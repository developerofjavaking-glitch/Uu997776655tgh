// Bull queue handles for offloaded background work.
//
// When REDIS_HOST is set, jobs run through Redis/Bull to external workers.
// When REDIS_HOST isn't set, convertQueue and videoNoteQueue run in-process
// using the local FFmpeg converter (utils/video-converter.js) so video stickers,
// GIFs, framed stickers, and /round video notes work without Redis.
const { EventEmitter } = require('events')
const Queue = require('bull')
const { convertVideoToSticker, convertVideoToNote } = require('./video-converter')

const REDIS_ENABLED = !!process.env.REDIS_HOST

const bullRedisConfig = REDIS_ENABLED
  ? {
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      password: process.env.REDIS_PASSWORD
    }
  : null

function makeStubQueue (name) {
  const err = () => {
    const e = new Error(`queue[${name}] disabled: REDIS_HOST not set`)
    e.code = 'QUEUE_DISABLED'
    return e
  }
  return {
    name,
    disabled: true,
    add: () => Promise.reject(err()),
    getWaiting: () => Promise.resolve([]),
    getWaitingCount: () => Promise.resolve(0),
    getRanges: () => Promise.resolve([]),
    getJobCounts: () => Promise.resolve({ waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0 }),
    getJob: () => Promise.resolve(null),
    on: () => {},
    close: () => Promise.resolve()
  }
}

function makeLocalQueue (name, processor, { concurrency = 2 } = {}) {
  const emitter = new EventEmitter()
  emitter.setMaxListeners(50)

  let nextId = 1
  const jobs = new Map()
  const waiting = []
  const active = new Set()
  const kv = new Map()
  let completedCount = 0
  let failedCount = 0
  let closed = false

  const client = {
    async set (key, value, ...args) {
      const upper = args.map((a) => String(a).toUpperCase())
      const hasNx = upper.includes('NX')
      const exIdx = upper.indexOf('EX')
      const ttlS = exIdx !== -1 ? Number(args[exIdx + 1]) : 0

      const existing = kv.get(key)
      if (existing && existing.expiresAt && existing.expiresAt <= Date.now()) {
        kv.delete(key)
      }
      if (hasNx && kv.has(key)) return null

      const expiresAt = ttlS > 0 ? Date.now() + ttlS * 1000 : 0
      kv.set(key, { value, expiresAt })
      if (ttlS > 0) {
        const t = setTimeout(() => {
          const cur = kv.get(key)
          if (cur && cur.expiresAt <= Date.now()) kv.delete(key)
        }, Math.min(ttlS * 1000, 2147483647))
        if (t.unref) t.unref()
      }
      return 'OK'
    }
  }

  const pump = () => {
    if (closed) return
    while (active.size < concurrency && waiting.length > 0) {
      const job = waiting.shift()
      active.add(job.id)
      job.processedOn = Date.now()
      Promise.resolve()
        .then(() => processor(job.data, job))
        .then((res) => {
          active.delete(job.id)
          completedCount++
          const payload = job.data?.input !== undefined
            ? { input: job.data.input, ...(res || {}) }
            : (res || {})
          job._completed = true
          job.returnvalue = payload
          emitter.emit('global:completed', job.id, JSON.stringify(payload))
          const keepSec = job.opts?.removeOnComplete === true
            ? 5
            : (Number(job.opts?.removeOnComplete?.age) || 300)
          const t = setTimeout(() => jobs.delete(job.id), keepSec * 1000)
          if (t.unref) t.unref()
          pump()
        })
        .catch((err) => {
          active.delete(job.id)
          failedCount++
          const reason = err?.message || String(err)
          job._failed = true
          job.failedReason = reason
          emitter.emit('global:failed', job.id, reason)
          if (job.opts?.removeOnFail === true) {
            jobs.delete(job.id)
          } else {
            const ageSec = Number(job.opts?.removeOnFail?.age) || 3600
            const t = setTimeout(() => jobs.delete(job.id), ageSec * 1000)
            if (t.unref) t.unref()
          }
          pump()
        })
    }
  }

  const queue = Object.assign(emitter, {
    name,
    local: true,
    disabled: false,
    client,
    async add (data, opts = {}) {
      if (closed) throw new Error(`queue[${name}] is closed`)
      const id = String(nextId++)
      const job = {
        id,
        data,
        opts,
        queue,
        timestamp: Date.now(),
        processedOn: null,
        returnvalue: null,
        failedReason: null,
        _completed: false,
        _failed: false,
        isCompleted: async () => job._completed,
        isFailed: async () => job._failed,
        remove: async () => { jobs.delete(id) }
      }
      jobs.set(id, job)

      const prio = Number(opts.priority) || Number.MAX_SAFE_INTEGER
      const insertAt = waiting.findIndex((j) => (Number(j.opts?.priority) || Number.MAX_SAFE_INTEGER) > prio)
      if (insertAt === -1) waiting.push(job)
      else waiting.splice(insertAt, 0, job)

      setImmediate(pump)
      return job
    },
    async getJob (id) {
      return jobs.get(String(id)) || null
    },
    async getWaiting (start = 0, end = -1) {
      const sliceEnd = end < 0 ? undefined : end + 1
      return waiting.slice(start, sliceEnd)
    },
    async getWaitingCount () {
      return waiting.length
    },
    async getRanges (_types, start = 0, end = -1) {
      const sliceEnd = end < 0 ? undefined : end + 1
      return waiting.slice(start, sliceEnd).map((j) => j.id)
    },
    async getJobCounts () {
      return {
        waiting: waiting.length,
        active: active.size,
        completed: completedCount,
        failed: failedCount,
        delayed: 0
      }
    },
    async close () {
      closed = true
      waiting.length = 0
    }
  })

  return queue
}

const MAX_LISTENERS = 50

function makeRealQueue (name) {
  const queue = new Queue(name, { redis: bullRedisConfig })
  queue.setMaxListeners(MAX_LISTENERS)
  return queue
}

if (!REDIS_ENABLED) {
  console.log('[queues] REDIS_HOST not set — using local FFmpeg queue for video conversion (removebg unavailable)')
}

const convertQueue = REDIS_ENABLED
  ? makeRealQueue('convert')
  : makeLocalQueue('convert', (data) => convertVideoToSticker(data), { concurrency: 2 })

const removebgQueue = REDIS_ENABLED
  ? makeRealQueue('removebg')
  : makeStubQueue('removebg')

const videoNoteQueue = REDIS_ENABLED
  ? makeRealQueue('videoNote')
  : makeLocalQueue('videoNote', (data) => convertVideoToNote(data), { concurrency: 2 })

module.exports = {
  convertQueue,
  removebgQueue,
  videoNoteQueue
}
