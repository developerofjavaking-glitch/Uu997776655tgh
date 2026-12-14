// All `bot.use(...)` middleware + the privateMessage composer construction.
// Order matters — preserves the exact chain from the original bot.js.
const Composer = require('telegraf/composer')

const { perfStage, perfRecord, perfTick, ENABLED: PERF_TIMING_ENABLED } = require('../utils/perf-timing')
const { touchLastSeen } = require('../utils/last-seen')
const { wrapAnswerCbQuery } = require('../utils/callback-text')
const { withTelegramContext, registerBotClient } = require('../utils/telegram')
const log = require('../utils/logger').scope('middleware')

const MAX_CHAIN_ACTIONS = 15

module.exports = (bot, {
  i18n,
  sessionMiddleware,
  updateUser,
  updateGroup,
  stats,
  retryMiddleware,
  defaultLocale,
  onUpdate
}) => {
  // Bind active Telegram client for modules that import utils/telegram directly.
  bot.use((ctx, next) => {
    if (ctx.botInfo?.id && ctx.telegram) {
      registerBotClient(ctx.botInfo.id, ctx.telegram)
    }
    if (typeof onUpdate === 'function') onUpdate(ctx)
    return withTelegramContext(ctx.telegram, () => next())
  })

  // answerCbQuery text is capped at 200 chars by Telegram and rendered as
  // plain text; our i18n strings are HTML written for replyWithHTML and a
  // dozen locales exceed the cap. Clamp centrally (utils/callback-text.js).
  bot.use((ctx, next) => {
    wrapAnswerCbQuery(ctx)
    return next()
  })

  // i18n
  bot.use(i18n)

  // Clears the blocked-chat cache for the current chat_id so a user who
  // unblocked us can receive replies immediately (the 429 retry itself lives
  // in the Telegram.prototype patch, utils/retry-api.js).
  bot.use(retryMiddleware())

  // Response-time stats
  bot.use(stats)

  // Session (in-memory telegraf/session — see bot/session-store.js)
  bot.use(perfStage('session', sessionMiddleware))

  // Chain-actions logger: records the last N actions per session to help
  // reproduce error traces. Also prepares answerCbQuery/answerInlineQuery
  // state arrays so handlers can mutate them and the middleware finalizes.
  bot.use(async (ctx, next) => {
    if (ctx.session && !ctx.session.chainActions) ctx.session.chainActions = []
    let action

    if (ctx.message && ctx.message.text) {
      const { text } = ctx.message
      action = text.startsWith('/') ? text.slice(0, 64) : `{text:${text.length}}`
    } else if (ctx.callbackQuery) {
      action = ctx.callbackQuery.data
    } else if (ctx.updateType) {
      action = `{${ctx.updateType}} `
    }

    if (ctx.updateSubTypes) action += ` [${ctx.updateSubTypes.join(', ')}]`

    if (!action) action = 'undefined'

    if (ctx.session) {
      if (ctx.session.chainActions.length > MAX_CHAIN_ACTIONS) ctx.session.chainActions.shift()
      ctx.session.chainActions.push(action)
    }

    return next(ctx).then(() => {
      if (ctx.callbackQuery && !ctx.state.cbAnswered) {
        return ctx.answerCbQuery().catch(() => {})
      }
    })
  })

  // Group chat commands upsert the group record
  bot.use(Composer.groupChat(Composer.command(updateGroup)))

  // User upsert — hydrates ctx.session.userInfo with a fresh doc from the DB.
  bot.use(perfStage('updateUser', async (ctx, next) => {
    await updateUser(ctx)
    const user = ctx.session?.userInfo
    const resolvedDefaultLocale = typeof defaultLocale === 'function' ? defaultLocale() : defaultLocale
    if (user && !user.localeChosen && resolvedDefaultLocale && !user._defaultLocaleApplied) {
      user._defaultLocaleApplied = true
      user.locale = resolvedDefaultLocale
      ctx.i18n.locale(resolvedDefaultLocale)
    }
    return next()
  }))

  // Gentle Ukrainization — auto-switch ru → uk when Telegram reports uk.
  bot.use((ctx, next) => {
    const user = ctx?.session?.userInfo
    if (user?.locale === 'ru' && !user.localeChosen && ctx.from?.language_code === 'uk') {
      user.locale = 'uk'
      ctx.i18n.locale('uk')
    }
    return next()
  })

  // Banned user guard
  bot.use((ctx, next) => {
    if (ctx?.session?.userInfo?.banned && ctx.from?.id !== ctx.config.mainAdminId) {
      if (ctx.inlineQuery) {
        return ctx.answerInlineQuery([], {
          is_personal: true,
          cache_time: 300
        }).catch(() => {})
      }
      return ctx.replyWithHTML(ctx.i18n.t('error.banned'))
    }
    return next()
  })

  const persistUserIfDirty = (ctx) => {
    const user = ctx.session?.userInfo
    if (!user || typeof user.save !== 'function') return null
    if (user.isModified && user.isModified()) {
      return user.save().catch(err => log.error('Failed to save user:', err.message))
    }
    touchLastSeen(ctx.db.User, user._id)
    return null
  }

  bot.use(async (ctx, next) => {
    if (!PERF_TIMING_ENABLED) {
      await next(ctx)
      const maybeSave = persistUserIfDirty(ctx)
      if (maybeSave) await maybeSave
      return
    }
    const handlerStart = Date.now()
    try {
      try {
        await next(ctx)
      } finally {
        perfRecord('handler', Date.now() - handlerStart)
      }
      const saveStart = Date.now()
      const maybeSave = persistUserIfDirty(ctx)
      try {
        if (maybeSave) await maybeSave
      } finally {
        perfRecord('userSave', Date.now() - saveStart)
      }
    } finally {
      perfTick()
    }
  })

  bot.use((ctx, next) => {
    if (ctx.update.my_chat_member) return false
    return next()
  })

  // privateMessage composer — only runs for 1:1 chats
  const privateMessage = new Composer()
  privateMessage.use((ctx, next) => {
    if (ctx.chat && ctx.chat.type === 'private') return next()
    return false
  })

  return { privateMessage }
}
