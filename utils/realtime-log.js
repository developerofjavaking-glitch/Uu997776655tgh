const { EventEmitter } = require('events')
const util = require('util')
const { redactBotToken } = require('./telegram-error')

const MAX_LOG_ENTRIES = 300
const emitter = new EventEmitter()
emitter.setMaxListeners(100)

const entries = []
let seq = 1

function formatArgs (args) {
  return args.map((item) => {
    if (typeof item === 'string') return item
    if (item instanceof Error) return item.stack || item.message
    return util.inspect(item, { depth: 3, breakLength: Infinity })
  }).join(' ')
}

function pushLog (level = 'info', scope = 'app', ...args) {
  const raw = args.length === 1 && typeof args[0] === 'string'
    ? args[0]
    : formatArgs(args)

  const entry = {
    id: seq++,
    ts: new Date().toISOString(),
    level,
    scope: scope || 'app',
    message: redactBotToken(raw)
  }

  entries.push(entry)
  if (entries.length > MAX_LOG_ENTRIES) {
    entries.splice(0, entries.length - MAX_LOG_ENTRIES)
  }

  emitter.emit('entry', entry)
  return entry
}

function getRecent (limit = 150) {
  const n = Math.max(1, Math.min(MAX_LOG_ENTRIES, parseInt(limit, 10) || 150))
  return entries.slice(-n)
}

function clear () {
  entries.length = 0
  emitter.emit('cleared')
}

function subscribe (onEntry, onCleared) {
  emitter.on('entry', onEntry)
  if (onCleared) emitter.on('cleared', onCleared)
  return () => {
    emitter.off('entry', onEntry)
    if (onCleared) emitter.off('cleared', onCleared)
  }
}

module.exports = {
  pushLog,
  getRecent,
  clear,
  subscribe
}
