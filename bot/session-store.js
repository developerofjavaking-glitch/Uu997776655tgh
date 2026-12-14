const session = require('telegraf/session')

const SESSION_TTL_SECONDS = 60 * 60 // 1 hour — telegraf checks expires on read

function getSessionKey (ctx) {
  if ((ctx.from && ctx.chat && ctx.chat.id === ctx.from.id) || (!ctx.chat && ctx.from)) {
    return `user:${ctx.from.id}`
  }
  if (ctx.from && ctx.chat) {
    return `${ctx.from.id}:${ctx.chat.id}`
  }
  return undefined
}

const MEM_MAX = 50000
const MEM_SWEEP_MS = 5 * 60 * 1000

function createMemoryStore () {
  const data = new Map()
  const interval = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of data) {
      if (entry && entry.expires && entry.expires < now) data.delete(key)
    }
    if (data.size > MEM_MAX) {
      const excess = data.size - MEM_MAX
      let i = 0
      for (const key of data.keys()) {
        if (i++ >= excess) break
        data.delete(key)
      }
    }
  }, MEM_SWEEP_MS)
  if (interval.unref) interval.unref()
  return data
}

const defaultStore = createMemoryStore()

function sessionMiddleware ({ isolated = false } = {}) {
  const store = isolated ? createMemoryStore() : defaultStore
  return session({ store, getSessionKey, ttl: SESSION_TTL_SECONDS })
}

module.exports = {
  sessionMiddleware,
  _sessionCount: () => defaultStore.size
}
