const fs = require('fs')
const path = require('path')
const { EventEmitter } = require('events')
const Telegraf = require('telegraf')
const Telegram = require('telegraf/telegram')

const baseConfig = require('../config.json')
const { createBotDb, defaultMemoryDb } = require('../database')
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
const { registerBotClient } = require('../utils/telegram')
const realtimeLog = require('../utils/realtime-log')
const log = require('../utils/logger').scope('bot-manager')

const privacyHtml = fs.readFileSync(path.resolve(__dirname, '../privacy.html'), 'utf-8')
const LOCALES_DIR = path.resolve(__dirname, '../locales')
const DATA_DIR = path.resolve(__dirname, '../.data')
const CONFIG_FILE = path.join(DATA_DIR, 'bot-config.json')

const AVAILABLE_LOCALES = fs.readdirSync(LOCALES_DIR)
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => f.replace(/\.yaml$/, ''))
  .sort()

const MAX_ACTIVITY = 30
const RECONNECT_DELAYS_MS = [2000, 5000, 10000, 20000, 30000]
const WATCHDOG_INTERVAL_MS = 30000

const maskToken = (token) => {
  if (!token) return ''
  const [id, secret = ''] = String(token).split(':')
  if (secret.length <= 8) return `${id}:••••`
  return `${id}:${secret.slice(0, 4)}••••••${secret.slice(-4)}`
}

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 })
  }
}

const dbFileForBot = (botId) => path.join(DATA_DIR, `db-${String(botId)}.json`)

const describeUpdate = (ctx) => {
  const actor = ctx.from?.username
    ? `@${ctx.from.username}`
    : `user:${ctx.from?.id || 'unknown'}`

  if (ctx.callbackQuery?.data) {
    return `${actor} tapped [${ctx.callbackQuery.data.slice(0, 48)}]`
  }
  if (ctx.inlineQuery) {
    return `${actor} inline "${(ctx.inlineQuery.query || '').slice(0, 32)}"`
  }
  const msg = ctx.message
  if (msg) {
    if (msg.text) {
      const hasCustomEmoji = msg.entities?.some((e) => e.type === 'custom_emoji')
      if (hasCustomEmoji) return `${actor} sent custom emoji`
      return msg.text.startsWith('/')
        ? `${actor} sent ${msg.text.split(/\s+/)[0].slice(0, 32)}`
        : `${actor} sent text (${msg.text.length} chars)`
    }
    if (msg.photo) return `${actor} sent photo`
    if (msg.sticker) return `${actor} sent sticker ${msg.sticker.emoji || ''}`.trim()
    if (msg.animation) return `${actor} sent animation/GIF`
    if (msg.video) return `${actor} sent video`
    if (msg.video_note) return `${actor} sent video note`
    if (msg.document) return `${actor} sent document (${msg.document.mime_type || 'file'})`
  }
  return `${actor} (${ctx.updateType || 'update'})`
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

class BotManager extends EventEmitter {
  constructor () {
    super()
    this.setMaxListeners(100)
    this.activeEntry = null
    this._saveTimer = null
    this._unsubscribeDb = null
    this._watchdogTimer = setInterval(() => this._runWatchdog(), WATCHDOG_INTERVAL_MS)
    if (this._watchdogTimer.unref) this._watchdogTimer.unref()
  }

  getLocales () {
    return AVAILABLE_LOCALES
  }

  _emitStatus () {
    this.emit('status', this.getBot())
  }

  _saveConfig () {
    try {
      ensureDataDir()
      if (!this.activeEntry) {
        if (fs.existsSync(CONFIG_FILE)) fs.unlinkSync(CONFIG_FILE)
        return
      }
      const e = this.activeEntry
      const payload = {
        id: e.id,
        token: e.token,
        botInfo: e.botInfo,
        adminId: e.adminId,
        defaultLocale: e.defaultLocale,
        autoRestart: e.autoRestart !== false,
        syncCommands: e.syncCommands !== false,
        desiredState: e.desiredState || 'running',
        source: e.source || 'web',
        createdAt: e.createdAt,
        updatesCount: e.updatesCount || 0
      }
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(payload, null, 2), { mode: 0o600 })
    } catch (err) {
      log.warn('Failed to persist bot config:', err.message)
    }
  }

  _flushDbSnapshot (botId) {
    if (!botId || !defaultMemoryDb?._memory) return
    try {
      ensureDataDir()
      const snap = defaultMemoryDb._memory.exportSnapshot()
      fs.writeFileSync(dbFileForBot(botId), JSON.stringify(snap), { mode: 0o600 })
    } catch (err) {
      log.warn('Failed to persist memory DB snapshot:', err.message)
    }
  }

  _scheduleDbSnapshot (botId) {
    if (!botId) return
    if (this._saveTimer) clearTimeout(this._saveTimer)
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null
      this._flushDbSnapshot(botId)
    }, 400)
    if (this._saveTimer.unref) this._saveTimer.unref()
  }

  _attachDbPersistence (botId, { resetIfMissing = false } = {}) {
    if (this._unsubscribeDb) {
      this._unsubscribeDb()
      this._unsubscribeDb = null
    }
    if (!defaultMemoryDb?._memory) return

    const file = dbFileForBot(botId)
    if (fs.existsSync(file)) {
      try {
        const raw = fs.readFileSync(file, 'utf8')
        defaultMemoryDb._memory.loadSnapshot(JSON.parse(raw))
        log.info(`Restored saved packs & users for bot id=${botId}`)
      } catch (err) {
        log.warn('Could not load DB snapshot:', err.message)
        if (resetIfMissing) defaultMemoryDb._memory.clearAll()
      }
    } else if (resetIfMissing) {
      defaultMemoryDb._memory.clearAll()
    }

    this._unsubscribeDb = defaultMemoryDb._memory.onChange(() => {
      this._scheduleDbSnapshot(botId)
    })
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
      wrapped.code = err?.code
      throw wrapped
    }
  }

  _buildBotInstance (entry) {
    const bot = new Telegraf(entry.token, {
      handlerTimeout: 90000,
      telegram: { webhookReply: false }
    })
    bot.options.username = entry.botInfo.username
    bot.context.botInfo = entry.botInfo
    registerBotClient(entry.id, bot.telegram)

    bot.catch((err, ctx) => {
      const msg = redactBotToken(err?.description || err?.message || 'unknown error')
      pushActivity(entry, `Handler error: ${msg}`)
      log.error(`@${entry.botInfo.username} handler error: ${msg}`)
      this._emitStatus()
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
      sessionMiddleware: sessionMiddleware({ isolated: false }),
      updateUser,
      updateGroup,
      stats,
      retryMiddleware,
      defaultLocale: () => entry.defaultLocale,
      onUpdate: (ctx) => {
        entry.updatesCount += 1
        entry.lastUpdateAt = new Date().toISOString()
        const summary = describeUpdate(ctx)
        pushActivity(entry, summary)
        realtimeLog.pushLog('update', `@${entry.botInfo.username}`, summary)
        this._emitStatus()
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

  _clearReconnectTimer (entry) {
    if (entry?.reconnectTimer) {
      clearTimeout(entry.reconnectTimer)
      entry.reconnectTimer = null
    }
  }

  _scheduleReconnect (entry, reason = 'Polling stopped unexpectedly') {
    if (!entry || entry !== this.activeEntry) return
    if (entry.shuttingDown || entry.desiredState !== 'running' || entry.autoRestart === false) return
    if (entry.reconnectTimer) return

    const attempt = entry.reconnectAttempts || 0
    const delayMs = RECONNECT_DELAYS_MS[Math.min(attempt, RECONNECT_DELAYS_MS.length - 1)]
    entry.reconnectAttempts = attempt + 1
    entry.status = 'reconnecting'
    entry.lastError = redactBotToken(reason)
    pushActivity(entry, `${entry.lastError} — reconnecting in ${Math.round(delayMs / 1000)}s`)
    log.warn(`@${entry.botInfo.username}: ${entry.lastError}; reconnecting in ${Math.round(delayMs / 1000)}s (attempt ${entry.reconnectAttempts})`)
    this._emitStatus()

    entry.reconnectTimer = setTimeout(async () => {
      entry.reconnectTimer = null
      if (!entry || entry !== this.activeEntry || entry.shuttingDown || entry.desiredState !== 'running') return

      try {
        await this.verifyToken(entry.token)
      } catch (err) {
        const msg = redactBotToken(err.message || 'Token check failed')
        // Only stop auto-reconnect if Telegram explicitly rejects the token (401/404)
        if (err.code === 401 || err.code === 404 || /401|Unauthorized|Not Found/i.test(msg)) {
          entry.status = 'error'
          entry.desiredState = 'stopped'
          entry.lastError = msg
          this._saveConfig()
          pushActivity(entry, `Reconnect halted: ${msg}`)
          log.error(`@${entry.botInfo.username}: reconnect halted (${msg})`)
          this._emitStatus()
          return
        }
        this._scheduleReconnect(entry, msg)
        return
      }

      try {
        await this._launchPolling(entry)
        log.info(`@${entry.botInfo.username} polling reconnected cleanly`)
      } catch (err) {
        this._scheduleReconnect(entry, err?.description || err?.message || 'Reconnect launch failed')
      }
    }, delayMs)
    if (entry.reconnectTimer.unref) entry.reconnectTimer.unref()
  }

  _runWatchdog () {
    const entry = this.activeEntry
    if (!entry || entry.shuttingDown || entry.desiredState !== 'running') return
    if (entry.status === 'running' && (!entry.bot || !entry.bot.polling?.started)) {
      this._scheduleReconnect(entry, 'Watchdog detected inactive polling loop')
    }
  }

  async _launchPolling (entry) {
    this._clearReconnectTimer(entry)
    entry.shuttingDown = false

    if (entry.bot) {
      await Promise.race([
        new Promise((resolve) => {
          try {
            entry.bot.stop(() => resolve())
          } catch (_) {
            resolve()
          }
        }),
        new Promise((resolve) => setTimeout(resolve, 1500))
      ])
      entry.bot = null
    }

    const bot = this._buildBotInstance(entry)
    entry.bot = bot

    let conflictHandled = false
    bot.telegram.getUpdates = withConflictWait(
      bot.telegram.getUpdates.bind(bot.telegram),
      {
        isShuttingDown: () => entry.shuttingDown,
        maxMs: 30 * 1000,
        retryMs: 10 * 1000,
        onConflictExceeded: async () => {
          if (conflictHandled || entry.shuttingDown || entry !== this.activeEntry) return
          conflictHandled = true
          const msg = 'Another instance is polling this bot token (409 conflict). Stop the other instance, then click Start to resume.'
          entry.shuttingDown = true
          this._clearReconnectTimer(entry)
          entry.desiredState = 'stopped'
          entry.status = 'error'
          entry.lastError = msg
          this._saveConfig()
          pushActivity(entry, msg)
          log.warn(`@${entry.botInfo.username}: ${msg}`)
          this._emitStatus()
          if (entry.bot) {
            try { entry.bot.stop() } catch (_) {}
            entry.bot = null
          }
        }
      }
    )

    await bot.launch({
      polling: {
        allowedUpdates: ALLOWED_UPDATES,
        stopCallback: () => {
          if (entry.shuttingDown || entry !== this.activeEntry) return
          if (entry.desiredState === 'running' && entry.autoRestart !== false) {
            this._scheduleReconnect(entry, 'Telegram polling stream interrupted')
          } else {
            entry.status = 'error'
            entry.lastError = 'Polling stopped unexpectedly'
            pushActivity(entry, entry.lastError)
            log.warn(`@${entry.botInfo.username}: ${entry.lastError}`)
            this._emitStatus()
          }
        }
      }
    })

    if (!bot.polling?.started) {
      throw new Error('Telegram polling failed to start (network or token conflict)')
    }

    entry.status = 'running'
    entry.desiredState = 'running'
    entry.startedAt = new Date().toISOString()
    entry.lastError = null
    entry.reconnectAttempts = 0
    this._saveConfig()
    pushActivity(entry, `Started polling as @${entry.botInfo.username}`)
    log.info(`Started polling as @${entry.botInfo.username}`)
    this._emitStatus()
  }

  async syncCommands () {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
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

    const msg = `Synced ${privateCommands.length} private & ${groupCommands.length} group commands (${locale})`
    pushActivity(entry, msg)
    log.info(`@${entry.botInfo.username}: ${msg}`)
    this._emitStatus()
    return { synced: privateCommands.length + groupCommands.length, locale }
  }

  async createAndStart ({ token, adminId = null, defaultLocale = 'en', syncCommands = true, autoRestart = true, source = 'web' }) {
    const cleanToken = String(token || '').trim()
    const botInfo = await this.verifyToken(cleanToken)
    const idKey = String(botInfo.id)

    const prev = this.activeEntry
    const sameBot = prev && prev.id === idKey
    if (prev) {
      if (prev.bot || prev.status === 'running' || prev.status === 'reconnecting') {
        await this.stopBot(prev.id, { persistDesiredStop: false }).catch(() => {})
      }
      if (!sameBot) {
        this._flushDbSnapshot(prev.id)
      }
    }

    const locale = AVAILABLE_LOCALES.includes(defaultLocale) ? defaultLocale : 'en'
    const parsedAdminId = adminId && /^\d+$/.test(String(adminId).trim())
      ? Number(String(adminId).trim())
      : null

    this._attachDbPersistence(idKey, { resetIfMissing: !sameBot })

    const entry = {
      id: idKey,
      token: cleanToken,
      maskedToken: maskToken(cleanToken),
      botInfo,
      adminId: parsedAdminId,
      defaultLocale: locale,
      autoRestart: autoRestart !== false,
      syncCommands: syncCommands !== false,
      source,
      status: 'starting',
      desiredState: 'running',
      createdAt: sameBot && prev.createdAt ? prev.createdAt : new Date().toISOString(),
      startedAt: null,
      updatesCount: sameBot ? (prev.updatesCount || 0) : 0,
      lastUpdateAt: sameBot ? prev.lastUpdateAt : null,
      lastError: null,
      reconnectAttempts: 0,
      reconnectTimer: null,
      shuttingDown: false,
      bot: null,
      db: createBotDb(),
      activity: sameBot && Array.isArray(prev.activity) ? prev.activity : []
    }

    this.activeEntry = entry
    this._saveConfig()
    this._emitStatus()

    try {
      await this._launchPolling(entry)
      if (syncCommands) {
        await this.syncCommands().catch((err) => {
          pushActivity(entry, `Command sync skipped: ${err?.description || err?.message}`)
          log.warn(`@${botInfo.username}: command sync skipped: ${err?.description || err?.message}`)
        })
      }
      log.info(`Hosted single bot @${botInfo.username} (id=${idKey}, locale=${locale})`)
      return this.serialize(entry)
    } catch (err) {
      entry.lastError = redactBotToken(err?.description || err?.message || String(err))
      pushActivity(entry, `Launch failed: ${entry.lastError}`)
      log.error(`Launch failed for @${botInfo.username}: ${entry.lastError}`)
      this._scheduleReconnect(entry, entry.lastError)
      throw err
    }
  }

  async restoreSavedBot () {
    if (this.activeEntry) return this.serialize(this.activeEntry)
    if (!fs.existsSync(CONFIG_FILE)) return null

    let saved
    try {
      saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
    } catch (err) {
      log.warn('Failed to parse saved bot config:', err.message)
      return null
    }

    if (!saved?.token || !saved?.botInfo?.username) return null
    const idKey = String(saved.id || saved.botInfo.id)

    this._attachDbPersistence(idKey, { resetIfMissing: false })

    const entry = {
      id: idKey,
      token: saved.token,
      maskedToken: maskToken(saved.token),
      botInfo: saved.botInfo,
      adminId: saved.adminId || null,
      defaultLocale: AVAILABLE_LOCALES.includes(saved.defaultLocale) ? saved.defaultLocale : 'en',
      autoRestart: saved.autoRestart !== false,
      syncCommands: saved.syncCommands !== false,
      source: saved.source || 'web',
      status: 'stopped',
      desiredState: saved.desiredState || 'running',
      createdAt: saved.createdAt || new Date().toISOString(),
      startedAt: null,
      updatesCount: saved.updatesCount || 0,
      lastUpdateAt: null,
      lastError: null,
      reconnectAttempts: 0,
      reconnectTimer: null,
      shuttingDown: false,
      bot: null,
      db: createBotDb(),
      activity: []
    }

    this.activeEntry = entry

    if (entry.desiredState === 'running') {
      log.info(`Restoring hosted bot @${entry.botInfo.username}...`)
      try {
        entry.botInfo = await this.verifyToken(entry.token)
        await this._launchPolling(entry)
      } catch (err) {
        const msg = redactBotToken(err?.description || err?.message || 'Restore failed')
        log.warn(`Restore polling failed for @${entry.botInfo.username}: ${msg}`)
        this._scheduleReconnect(entry, msg)
      }
    } else {
      pushActivity(entry, `Restored @${entry.botInfo.username} in stopped state`)
      log.info(`Restored saved bot @${entry.botInfo.username} (stopped)`)
      this._emitStatus()
    }

    return this.serialize(entry)
  }

  async updateSettings ({ defaultLocale, adminId, autoRestart }) {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
      err.statusCode = 404
      throw err
    }

    if (defaultLocale !== undefined) {
      if (!AVAILABLE_LOCALES.includes(defaultLocale)) {
        const err = new Error(`Unsupported locale: ${defaultLocale}`)
        err.statusCode = 400
        throw err
      }
      entry.defaultLocale = defaultLocale
    }

    if (adminId !== undefined) {
      const cleaned = String(adminId || '').trim()
      if (!cleaned) {
        entry.adminId = null
      } else if (/^\d+$/.test(cleaned)) {
        entry.adminId = Number(cleaned)
      } else {
        const err = new Error('Admin Telegram ID must contain digits only')
        err.statusCode = 400
        throw err
      }
      if (entry.bot?.context?.config) {
        if (entry.adminId) entry.bot.context.config.mainAdminId = entry.adminId
        else delete entry.bot.context.config.mainAdminId
      }
    }

    if (autoRestart !== undefined) {
      entry.autoRestart = Boolean(autoRestart)
    }

    this._saveConfig()
    const summary = `Settings updated (locale=${entry.defaultLocale}, admin=${entry.adminId || 'none'}, autoRestart=${entry.autoRestart})`
    pushActivity(entry, summary)
    log.info(`@${entry.botInfo.username}: ${summary}`)
    this._emitStatus()
    return this.serialize(entry)
  }

  async startBot () {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
      err.statusCode = 404
      throw err
    }
    if (entry.status === 'running' && entry.bot?.polling?.started) {
      return this.serialize(entry)
    }
    entry.desiredState = 'running'
    await this._launchPolling(entry)
    return this.serialize(entry)
  }

  async restartBot () {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
      err.statusCode = 404
      throw err
    }
    log.info(`Restarting @${entry.botInfo.username}...`)
    await this.stopBot(entry.id, { persistDesiredStop: false })
    entry.desiredState = 'running'
    await this._launchPolling(entry)
    return this.serialize(entry)
  }

  async stopBot (_id, { persistDesiredStop = true } = {}) {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
      err.statusCode = 404
      throw err
    }
    entry.shuttingDown = true
    this._clearReconnectTimer(entry)
    if (persistDesiredStop) entry.desiredState = 'stopped'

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
    this._flushDbSnapshot(entry.id)
    if (persistDesiredStop) this._saveConfig()
    pushActivity(entry, `Stopped @${entry.botInfo.username}`)
    log.info(`Stopped @${entry.botInfo.username}`)
    this._emitStatus()
    return this.serialize(entry)
  }

  async removeBot () {
    const entry = this.activeEntry
    if (!entry) {
      const err = new Error('No bot is currently hosted')
      err.statusCode = 404
      throw err
    }
    const id = entry.id
    await this.stopBot(id, { persistDesiredStop: true })
    this.activeEntry = null
    this._saveConfig()
    this._emitStatus()
    return { deleted: true, id }
  }

  async shutdownAll () {
    if (!this.activeEntry) return
    const entry = this.activeEntry
    entry.shuttingDown = true
    this._clearReconnectTimer(entry)
    this._flushDbSnapshot(entry.id)
    // Preserve desiredState on disk so next server boot resumes automatically!
    this._saveConfig()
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
  }

  async getLiveData () {
    const activeDb = this.activeEntry?.db || createBotDb()
    const [usersCount, packsCount, stickersCount, recentPacks, recentUsers] = await Promise.all([
      activeDb.User.countDocuments({}),
      activeDb.StickerSet.countDocuments({ deleted: { $ne: true }, create: true }),
      activeDb.Sticker.countDocuments({ deleted: false }),
      activeDb.StickerSet.find({ deleted: { $ne: true }, create: true })
        .sort({ updatedAt: -1 })
        .limit(12)
        .lean(),
      activeDb.User.find({})
        .sort({ updatedAt: -1 })
        .limit(10)
        .lean()
    ])

    const packsWithCounts = await Promise.all(
      recentPacks.map(async (p) => {
        const count = await activeDb.Sticker.countDocuments({ stickerSet: p._id, deleted: false })
        return {
          id: String(p._id),
          name: p.name,
          title: p.title,
          packType: p.inline ? 'inline' : (p.packType || 'regular'),
          ownerTelegramId: p.ownerTelegramId || null,
          stickersCount: count,
          boost: Boolean(p.boost),
          public: Boolean(p.public),
          url: p.inline
            ? null
            : `https://t.me/${p.packType === 'custom_emoji' ? 'addemoji' : 'addstickers'}/${p.name}`,
          updatedAt: p.updatedAt
        }
      })
    )

    return {
      counts: {
        users: usersCount,
        packs: packsCount,
        stickers: stickersCount
      },
      recentPacks: packsWithCounts,
      recentUsers: recentUsers.map((u) => ({
        id: String(u._id),
        telegramId: u.telegram_id,
        name: [u.first_name, u.last_name].filter(Boolean).join(' ') || `User ${u.telegram_id}`,
        username: u.username || null,
        locale: u.locale || 'en',
        updatedAt: u.updatedAt
      }))
    }
  }

  getBot () {
    return this.activeEntry ? this.serialize(this.activeEntry) : null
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
      autoRestart: entry.autoRestart !== false,
      source: entry.source,
      status: entry.status,
      desiredState: entry.desiredState,
      reconnectAttempts: entry.reconnectAttempts || 0,
      mode: 'polling',
      createdAt: entry.createdAt,
      startedAt: entry.startedAt,
      updatesCount: entry.updatesCount,
      lastUpdateAt: entry.lastUpdateAt,
      lastError: entry.lastError,
      activity: entry.activity.slice(0, 12)
    }
  }

  listBots () {
    return this.activeEntry ? [this.serialize(this.activeEntry)] : []
  }
}

module.exports = {
  BotManager,
  maskToken,
  AVAILABLE_LOCALES
}
