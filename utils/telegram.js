// utils/telegram.js
// Ensure retry-api prototype patch is applied before any Telegram instance is created.
require('./retry-api')

const { AsyncLocalStorage } = require('async_hooks')
const Telegram = require('telegraf/telegram')

const instances = new Map()
const byBotId = new Map()
const telegramContext = new AsyncLocalStorage()
let warnedMissingToken = false

function extractBotId (token) {
  const match = String(token || '').match(/^(\d+):/)
  if (!match || match[1] === '0') return null
  return match[1]
}

function registerBotClient (botId, client) {
  if (!botId || !client) return
  byBotId.set(String(botId), client)
}

function getByBotId (botId) {
  if (!botId) return null
  return byBotId.get(String(botId)) || null
}

/**
 * Get (or lazily create) a shared Telegram client for a given bot token.
 * Using the same token always returns the same instance — reuses the HTTP agent
 * and prevents listener/memory accumulation across the codebase.
 */
function getTelegram (token = process.env.BOT_TOKEN) {
  const effectiveToken = token || '0:unconfigured'
  if (!token && !warnedMissingToken) {
    warnedMissingToken = true
    console.warn('[telegram] BOT_TOKEN not set — primary Telegram client in standby mode')
  }
  let client = instances.get(effectiveToken)
  if (!client) {
    client = new Telegram(effectiveToken)
    instances.set(effectiveToken, client)
  }
  const botId = extractBotId(effectiveToken)
  if (botId) registerBotClient(botId, client)
  return client
}

function withTelegramContext (client, fn) {
  return telegramContext.run(client, fn)
}

function activeTelegram () {
  return telegramContext.getStore() || getTelegram()
}

const defaultProxy = new Proxy({}, {
  get (_, prop) {
    if (prop === 'get') return getTelegram
    if (prop === 'Telegram') return Telegram
    if (prop === 'withTelegramContext') return withTelegramContext
    if (prop === 'registerBotClient') return registerBotClient
    if (prop === 'getByBotId') return getByBotId
    const target = activeTelegram()
    const value = target[prop]
    return typeof value === 'function' ? value.bind(target) : value
  }
})

module.exports = defaultProxy
module.exports.get = getTelegram
module.exports.Telegram = Telegram
module.exports.withTelegramContext = withTelegramContext
module.exports.registerBotClient = registerBotClient
module.exports.getByBotId = getByBotId
