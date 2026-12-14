const fs = require('fs')
const path = require('path')
const Telegraf = require('telegraf')
const Telegram = require('telegraf/telegram')

const baseConfig = require('../config.json')
const { createBotDb } = require('../database')
const handlers = require('../handlers')
const scenes = require('../scenes')
const {
  updateUser,
  updateGroup,
  stats,
  retryMiddleware
} = require('../utils')
const i18n = require('../utils/i18n')
const { sessionMiddleware } = require('./session-store')
const registerMiddleware = require('./middleware')
const registerCommands = require('./commands')
const { ALLOWED_UPDATES, withConflictWait } = require('./launch')
const { TOKEN_RE } = require('./preflight')
const { redactBotToken } = require('../utils/telegram-error')
const log = require('../utils/logger').scope('bot-manager')

const privacyHtml = fs.readFileSync(path.resolve(__dirname, '../privacy.html'), 'utf-8')
const LOCALES_DIR = path.resolve(__dirname, '../locales')

const AVAILABLE_LOCALES = fs.readdirSync(LOCALES_DIR)
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => f.replace(/\.yaml$/, ''))
  .sort()

const MAX_ACTIVITY = 20

const maskToken = (token) => {
  if (!token) return ''
  const [id, secret = ''] = String(token).split(':')
  if (secret.length <= 8) return `${id}:••••`
  return `${id}:${secret.slice(0, 4)}••••••${secret.slice(-4)}`
}

const pushActivity = (entry, event) => {
  entry.activity.unshift({
    at: new Date().toISOString(),
    text: redactBotToken(event)
  })
  if (entry.activity.length > MAX_ACTIVITY) {
    entry.activity.length = MAX_ACTIVITY
  }
}

class BotManager {
  constructor () {
    this.bots = new Map()
  }

  getLocales () {
    return AVAILABLE_LOCALES
  }

  async verifyToken (rawToken) {
    const token = String(rawToken || '').trim()
    if (!TOKEN_RE.test(token)) {
      const err = new Error('Invalid bot token format. Expected `<digits>:<secret>` from @BotFather.')
      err.statusCode = 400
      throw err
    }

    const client = new Telegram(token)
    try {
      const me = await client.getMe()
      return {
        id: me.id,
        username: me.username,
        first_name: me.first_name,
        can_join_groups: Boolean(me.can_join_groups),
        can_read_all_group_messages: Boolean(me.can_read_all_group_messages),
        supports_inline_queries: Boolean(me.supports_inline_queries)
      }
    } catch (err) {
      const reason = redactBotToken(err?.description || err?.message || 'Telegram rejected this bot token')
      const wrapped = new Error(`Telegram verification failed: ${reason}`)
      wrapped.statusCode = 400
      throw wrapped
    }
  }

  _buildBotInstance (entry) {
    const bot = new Telegraf(entry.token, {
      handlerTimeout: 1,
      telegram: { webhookReply: false }
    })

    bot.catch((err, ctx) => {
      pushActivity(entry, `Handler error: ${err?.message || 'unknown error'}`)
      return handlers.handleError(err, ctx)
    })

    const db = entry.db || createBotDb()
    entry.db = db

    bot.context.config = {
      ...baseConfig,
      ...(entry.adminId ? { mainAdminId: entry.adminId } : {})
    }
    bot.context.db = db

    const { privateMessage } = registerMiddleware(bot, {
      i18n,
      sessionMiddleware: sessionMiddleware({ isolated: true }),
      updateUser,
      updateGroup,
      stats,
      retryMiddleware,
      defaultLocale: entry.defaultLocale,
      onUpdate: (ctx) => {
        entry.updatesCount += 1
        entry.lastUpdateAt = new Date().toISOString()
        const cmd = ctx.message?.text?.startsWith('/')
          ? ctx.message.text.split(/[\s@]/)[0].slice(0, 32)
          : ctx.updateType
        if (cmd) {
          pushActivity(entry, `Update (${cmd}) from user ${ctx.from?.id || 'unknown'}`)
        }
      }
    })

    registerCommands(bot, privateMessage, {
      handlers,
      privacyHtml,
      db,
      scenes
    })

    return bot
  }

  async _launchPolling (entry) {
    entry.shuttingDown = false
    const bot = this._buildBotInstance(entry)
    entry.bot = bot

    bot.telegram.getUpdates = withConflictWait(
      bot.telegram.getUpdates.bind(bot.telegram),
      { isShuttingDown: () => entry.shuttingDown }
    )

    await bot.launch({
      polling: {
        allowedUpdates: ALLOWED_UPDATES,
        stopCallback: () => {
          if (entry.shuttingDown) return
          entry.status = 'error'
          entry.lastError = 'Polling stopped unexpectedly (check for another running instance or revoked token)'
          pushActivity(entry, entry.lastError)
        }
      }
    })

    entry.status = 'running'
    entry.startedAt = new Date().toISOString()
    entry.lastError = null
    pushActivity(entry, `Started polling as @${entry.botInfo.username}`)
  }

  async syncCommands (id) {
    const entry = this.bots.get(String(id))
    if (!entry) {
      const err = new Error('Bot instance not found')
      err.statusCode = 404
      throw err
    }

    const locale = AVAILABLE_LOCALES.includes(entry.defaultLocale) ? entry.defaultLocale : 'en'
    const client = entry.bot ? entry.bot.telegram : new Telegram(entry.token)

    const privateCommands = [
      { command: 'start', description: i18n.t(locale, 'cmd.start.commands.start') },
      { command: 'packs', description: i18n.t(locale, 'cmd.start.commands.packs') },
      { command: 'new', description: i18n.t(locale, 'cmd.start.commands.new') },
      { command: 'catalog', description: i18n.t(locale, 'cmd.start.commands.catalog') },
      { command: 'clear', description: i18n.t(locale, 'cmd.start.commands.clear') },
      { command: 'round', description: i18n.t(locale, 'cmd.start.commands.round') },
      { command: 'original', description: i18n.t(locale, 'cmd.start.commands.original') },
      { command: 'donate', description: i18n.t(locale, 'cmd.start.commands.donate') },
      { command: 'lang', description: i18n.t(locale, 'cmd.start.commands.lang') }
    ]

    const groupCommands = [
      { command: 'ss', description: i18n.t(locale, 'cmd.start.commands.ss') },
      { command: 'packs', description: i18n.t(locale, 'cmd.start.commands.packs') }
    ]

    await client.callApi('setMyCommands', {
      commands: privateCommands,
      scope: JSON.stringify({ type: 'all_private_chats' })
    })
    await client.callApi('setMyCommands', {
      commands: groupCommands,
      scope: JSON.stringify({ type: 'all_group_chats' })
    })

    pushActivity(entry, `Synced ${privateCommands.length} private & ${groupCommands.length} group commands (${locale})`)
    return { synced: privateCommands.length + groupCommands.length, locale }
  }

  async createAndStart ({ token, adminId = null, defaultLocale = 'en', syncCommands = true, source = 'web' }) {
    const cleanToken = String(token || '').trim()
    const botInfo = await this.verifyToken(cleanToken)
    const idKey = String(botInfo.id)

    const existing = this.bots.get(idKey)
    if (existing && existing.status === 'running') {
      const err = new Error(`Bot @${botInfo.username} is already running`)
      err.statusCode = 409
      throw err
    }

    const locale = AVAILABLE_LOCALES.includes(defaultLocale) ? defaultLocale : 'en'
    const parsedAdminId = adminId && /^\d+$/.test(String(adminId).trim())
      ? Number(String(adminId).trim())
      : null

    if (existing) {
      await this.stopBot(idKey).catch(() => {})
    }

    const entry = {
      id: idKey,
      token: cleanToken,
      maskedToken: maskToken(cleanToken),
      botInfo,
      adminId: parsedAdminId,
      defaultLocale: locale,
      source,
      status: 'starting',
      createdAt: existing?.createdAt || new Date().toISOString(),
      startedAt: null,
      updatesCount: existing?.updatesCount || 0,
      lastUpdateAt: existing?.lastUpdateAt || null,
      lastError: null,
      shuttingDown: false,
      bot: null,
      db: existing?.db || createBotDb(),
      activity: existing?.activity || []
    }

    this.bots.set(idKey, entry)

    try {
      await this._launchPolling(entry)
      if (syncCommands) {
        await this.syncCommands(idKey).catch((err) => {
          pushActivity(entry, `Command sync skipped: ${err?.description || err?.message}`)
        })
      }
      log.info(`Launched bot @${botInfo.username} (id=${idKey}, locale=${locale})`)
      return this.serialize(entry)
    } catch (err) {
      entry.status = 'error'
      entry.lastError = redactBotToken(err?.description || err?.message || String(err))
      pushActivity(entry, `Launch failed: ${entry.lastError}`)
      throw err
    }
  }

  async startBot (id) {
    const entry = this.bots.get(String(id))
    if (!entry) {
      const err = new Error('Bot instance not found')
      err.statusCode = 404
      throw err
    }
    if (entry.status === 'running') return this.serialize(entry)
    await this._launchPolling(entry)
    return this.serialize(entry)
  }

  async stopBot (id) {
    const entry = this.bots.get(String(id))
    if (!entry) {
      const err = new Error('Bot instance not found')
      err.statusCode = 404
      throw err
    }
    entry.shuttingDown = true
    if (entry.bot) {
      await Promise.race([
        new Promise((resolve) => {
          try {
            entry.bot.stop(() => resolve())
          } catch (_) {
            resolve()
          }
        }),
        new Promise((resolve) => setTimeout(resolve, 2500))
      ])
      entry.bot = null
    }
    entry.status = 'stopped'
    pushActivity(entry, `Stopped @${entry.botInfo.username}`)
    return this.serialize(entry)
  }

  async removeBot (id) {
    const key = String(id)
    if (!this.bots.has(key)) {
      const err = new Error('Bot instance not found')
      err.statusCode = 404
      throw err
    }
    await this.stopBot(key)
    this.bots.delete(key)
    return { deleted: true, id: key }
  }

  async shutdownAll () {
    const stops = []
    for (const id of this.bots.keys()) {
      stops.push(this.stopBot(id).catch(() => {}))
    }
    await Promise.allSettled(stops)
  }

  serialize (entry) {
    return {
      id: entry.id,
      username: entry.botInfo.username,
      firstName: entry.botInfo.first_name,
      telegramUrl: `https://t.me/${entry.botInfo.username}`,
      canJoinGroups: entry.botInfo.can_join_groups,
      supportsInlineQueries: entry.botInfo.supports_inline_queries,
      maskedToken: entry.maskedToken,
      adminId: entry.adminId,
      defaultLocale: entry.defaultLocale,
      source: entry.source,
      status: entry.status,
      mode: 'polling',
      createdAt: entry.createdAt,
      startedAt: entry.startedAt,
      updatesCount: entry.updatesCount,
      lastUpdateAt: entry.lastUpdateAt,
      lastError: entry.lastError,
      activity: entry.activity.slice(0, 8)
    }
  }

  listBots () {
    return Array.from(this.bots.values()).map((entry) => this.serialize(entry))
  }
}

module.exports = {
  BotManager,
  maskToken,
  AVAILABLE_LOCALES
}
