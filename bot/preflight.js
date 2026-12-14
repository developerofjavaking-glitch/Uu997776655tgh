const defaultLog = require('../utils/logger').scope('preflight')

const TOKEN_RE = /^\d+:[A-Za-z0-9_-]{30,}$/

const requireBotToken = (token = process.env.BOT_TOKEN) => {
  if (!token) {
    return { ok: false, name: 'BOT_TOKEN', detail: 'env var is empty or unset' }
  }
  if (!TOKEN_RE.test(token)) {
    return { ok: false, name: 'BOT_TOKEN', detail: 'malformed (expected `<digits>:<35+ chars>`)' }
  }
  return { ok: true, name: 'BOT_TOKEN' }
}

const requireMongoUri = (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    return { ok: false, name: 'MONGODB_URI', detail: 'env var is empty or unset' }
  }
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    return { ok: false, name: 'MONGODB_URI', detail: 'must start with mongodb:// or mongodb+srv://' }
  }
  return { ok: true, name: 'MONGODB_URI' }
}

const waitForMongo = (connection, timeoutMs = 6_000) => new Promise((resolve) => {
  if (!connection || connection.isMemory || connection.readyState === 1) {
    return resolve({ ok: true, name: 'mongo', detail: connection?.isMemory ? 'in-memory fallback' : 'connected' })
  }
  if (!process.env.MONGODB_URI) {
    return resolve({ ok: false, name: 'mongo', detail: 'MONGODB_URI not set (using in-memory store)' })
  }
  const timer = setTimeout(() => {
    connection.removeListener('open', onOpen)
    resolve({ ok: false, name: 'mongo', detail: `did not open within ${timeoutMs}ms — using in-memory store` })
  }, timeoutMs)
  const onOpen = () => {
    clearTimeout(timer)
    resolve({ ok: true, name: 'mongo' })
  }
  connection.once('open', onOpen)
})

const pingTelegram = async (bot) => {
  try {
    const me = await bot.telegram.getMe()
    return { ok: true, name: 'telegram', detail: `@${me.username} (id=${me.id})`, botInfo: me }
  } catch (err) {
    return {
      ok: false,
      name: 'telegram',
      detail: err?.description || err?.message || String(err)
    }
  }
}

const runPreflight = async ({ bot, dbConnection, log = defaultLog, exitOnFailure = true }) => {
  const checks = []
  const tokenCheck = requireBotToken()
  const mongoCheck = requireMongoUri()
  checks.push(tokenCheck)
  checks.push(mongoCheck)

  let mongo = { ok: false, name: 'mongo' }
  let telegram = { ok: false, name: 'telegram' }

  const probes = []
  if (mongoCheck.ok && dbConnection) {
    probes.push(waitForMongo(dbConnection).then((res) => { mongo = res; checks.push(res) }))
  }
  if (tokenCheck.ok && bot) {
    probes.push(pingTelegram(bot).then((res) => { telegram = res; checks.push(res) }))
  }
  await Promise.all(probes)

  for (const check of checks) {
    if (check.ok) {
      log.info(`✓ ${check.name}${check.detail ? ` — ${check.detail}` : ''}`)
    } else {
      log.warn(`! ${check.name} — ${check.detail}`)
    }
  }

  const failed = checks.filter((c) => !c.ok)
  if (failed.length > 0 && exitOnFailure) {
    log.error(`${failed.length} check(s) failed — aborting startup`)
    process.exit(1)
  }

  return {
    ok: failed.length === 0,
    mongoOk: mongo.ok && !dbConnection?.isMemory,
    telegramOk: telegram.ok,
    botInfo: telegram.botInfo || null,
    checks
  }
}

module.exports = {
  runPreflight,
  requireBotToken,
  requireMongoUri,
  waitForMongo,
  pingTelegram,
  TOKEN_RE
}
