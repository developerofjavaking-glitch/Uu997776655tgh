const fs = require('fs')
const path = require('path')
const Telegraf = require('telegraf')

const { db } = require('./database')
const handlers = require('./handlers')
const scenes = require('./scenes')
const {
  updateUser,
  updateGroup,
  stats,
  updateMonitor,
  retryMiddleware
} = require('./utils')

const { sessionMiddleware } = require('./bot/session-store')
const registerMiddleware = require('./bot/middleware')
const registerCommands = require('./bot/commands')
const launch = require('./bot/launch')
const syncLocales = require('./bot/locale-sync')
const { runPreflight } = require('./bot/preflight')
const { BotManager } = require('./bot/manager')
const { startServer } = require('./server')
const log = require('./utils/logger').scope('bot')
const { logError } = require('./utils/error-line')

const MONITOR_INTERVAL_MS = 25 * 1000
const SHUTDOWN_TIMEOUT_MS = 35_000

const manager = new BotManager()
const hasPrimaryToken = Boolean(process.env.BOT_TOKEN)

const bot = new Telegraf(process.env.BOT_TOKEN || '0:unconfigured', {
  handlerTimeout: 1,
  telegram: { webhookReply: false }
})

bot.catch(handlers.handleError)
bot.context.config = require('./config.json')
bot.context.db = db

const i18n = require('./utils/i18n')
const privacyHtml = fs.readFileSync(path.resolve(__dirname, 'privacy.html'), 'utf-8')

const { privateMessage } = registerMiddleware(bot, {
  i18n,
  sessionMiddleware: sessionMiddleware(),
  updateUser,
  updateGroup,
  stats,
  retryMiddleware
})

registerCommands(bot, privateMessage, {
  handlers,
  privacyHtml,
  db,
  scenes
})

let shuttingDown = false
let httpServer = null

;(async () => {
  const webhookPath = process.env.BOT_DOMAIN && hasPrimaryToken
    ? `/Boom-Stik-Bot:${process.env.BOT_TOKEN}`
    : null
  const webhookHandler = webhookPath ? bot.webhookCallback(webhookPath) : null

  httpServer = await startServer({
    manager,
    port: parseInt(process.env.APP_PORT, 10) || 3000,
    host: '0.0.0.0',
    webhookPath,
    webhookHandler
  })

  const preflight = await runPreflight({
    bot: hasPrimaryToken ? bot : null,
    dbConnection: db.connection,
    exitOnFailure: false
  })

  if (hasPrimaryToken && preflight.telegramOk) {
    if (preflight.botInfo) {
      bot.options.username = preflight.botInfo.username
      bot.context.botInfo = preflight.botInfo
    }
    if (process.env.BOT_DOMAIN) {
      let domain = process.env.BOT_DOMAIN
      if (domain.startsWith('https://') || domain.startsWith('http://')) {
        domain = new URL(domain).host
      }
      await bot.telegram.setWebhook(`https://${domain}${webhookPath}`, {
        allowed_updates: launch.ALLOWED_UPDATES
      })
      log.info('primary bot started (webhook on port 3000)')
    } else {
      await manager.createAndStart({
        token: process.env.BOT_TOKEN,
        source: 'env',
        syncCommands: false
      })
    }

    if (preflight.mongoOk) {
      syncLocales(bot, i18n, db.connection).catch((err) => log.error('[locale-sync] failed:', err.message))
    }

    const monitorInterval = setInterval(() => updateMonitor(), MONITOR_INTERVAL_MS)
    if (monitorInterval.unref) monitorInterval.unref()
  } else {
    const restored = await manager.restoreSavedBot().catch((err) => {
      log.warn('Failed to restore saved bot:', err.message)
      return null
    })
    if (!restored) {
      log.info('Primary BOT_TOKEN not active — host a bot anytime from the Web Control on port 3000')
    }
  }

  if (preflight.mongoOk) {
    require('./broadcast').startWorker()
    require('./pack-ops/worker').start()
    require('./utils/studio-invoices').start()
    require('./utils/placeholder-sweeper').start()
      .catch((err) => log.error('[placeholder-sweeper] failed to start:', err.message))
  }
})().catch((err) => {
  log.error('Startup failed:', err?.stack || err)
  process.exit(1)
})

const gracefulShutdown = async (signal) => {
  if (shuttingDown) return
  shuttingDown = true

  log.info(`${signal} received, shutting down gracefully…`)

  const drain = Promise.allSettled([
    new Promise((resolve) => (httpServer ? httpServer.close(() => resolve()) : resolve())),
    manager.shutdownAll(),
    hasPrimaryToken ? bot.stop() : Promise.resolve(),
    require('./utils/metrics').flush(),
    require('./broadcast').stopWorker(),
    require('./pack-ops/worker').stop(),
    require('./utils/studio-invoices').stop(),
    require('./utils/placeholder-sweeper').stop(),
    require('./utils/convert-results').stop()
  ]).then((results) => {
    for (const r of results) {
      if (r.status === 'rejected') log.error('shutdown error:', r.reason?.stack || r.reason)
    }
  })

  const timeout = new Promise((resolve) => {
    const t = setTimeout(() => {
      log.warn(`shutdown timed out after ${SHUTDOWN_TIMEOUT_MS}ms, exiting anyway`)
      resolve()
    }, SHUTDOWN_TIMEOUT_MS)
    if (t.unref) t.unref()
  })

  await Promise.race([drain.catch((err) => log.error('shutdown error:', err?.stack || err)), timeout])

  process.exit(0)
}

process.on('SIGTERM', (signal) => { gracefulShutdown(signal || 'SIGTERM') })
process.on('SIGINT', (signal) => { gracefulShutdown(signal || 'SIGINT') })

process.on('unhandledRejection', (reason) => {
  logError(reason, { where: 'process:unhandledRejection' })
})

process.on('uncaughtException', (err, origin) => {
  logError(err, { where: 'process:uncaughtException', fields: { origin } })
  process.exit(1)
})
