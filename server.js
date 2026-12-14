const http = require('http')
const fs = require('fs')
const path = require('path')
const { isMongoConnected } = require('./database/connection')
const { redactBotToken } = require('./utils/telegram-error')
const log = require('./utils/logger').scope('server')

const WEB_DIR = path.resolve(__dirname, 'web')
const BANNERS_DIR = path.resolve(__dirname, 'banners', 'dist')
const PRIVACY_FILE = path.resolve(__dirname, 'privacy.html')
const MAX_BODY_BYTES = 32 * 1024

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
}

function sendJson (res, statusCode, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(body)
}

function readJsonBody (req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        const err = new Error('Request payload too large')
        err.statusCode = 413
        reject(err)
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) return resolve({})
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          const err = new Error('Expected JSON object body')
          err.statusCode = 400
          return reject(err)
        }
        resolve(parsed)
      } catch (_) {
        const err = new Error('Invalid JSON body')
        err.statusCode = 400
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function serveSafeFile (res, baseDir, relPath) {
  const cleanRel = relPath.replace(/^\/+/, '')
  const resolved = path.resolve(baseDir, cleanRel)
  if (!resolved.startsWith(baseDir + path.sep)) {
    sendJson(res, 403, { error: 'Forbidden' })
    return
  }
  fs.readFile(resolved, (err, data) => {
    if (err) {
      sendJson(res, 404, { error: 'Not found' })
      return
    }
    const ext = path.extname(resolved).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    })
    res.end(data)
  })
}

function createAppServer ({ manager, webhookHandler = null, webhookPath = null }) {
  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    const pathname = reqUrl.pathname

    if (webhookHandler && webhookPath && pathname === webhookPath && req.method === 'POST') {
      return webhookHandler(req, res)
    }

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          storage: isMongoConnected() ? 'mongodb' : 'memory',
          redisEnabled: Boolean(process.env.REDIS_HOST),
          activeBots: manager.listBots().filter((b) => b.status === 'running').length
        })
      }

      if (pathname === '/api/capabilities' && req.method === 'GET') {
        const bannersCount = fs.existsSync(BANNERS_DIR)
          ? fs.readdirSync(BANNERS_DIR).filter((f) => f.endsWith('.png')).length
          : 0
        return sendJson(res, 200, {
          storage: isMongoConnected() ? 'mongodb' : 'memory',
          redisQueues: Boolean(process.env.REDIS_HOST),
          mtproto: Boolean(process.env.TELEGRAM_API_ID && process.env.TELEGRAM_API_HASH),
          tenor: Boolean(process.env.TENOR_KEY),
          locales: manager.getLocales(),
          sharp: true,
          bannersCount
        })
      }

      if (pathname === '/api/bots' && req.method === 'GET') {
        return sendJson(res, 200, { bots: manager.listBots() })
      }

      if (pathname === '/api/bots/verify' && req.method === 'POST') {
        const body = await readJsonBody(req)
        const botInfo = await manager.verifyToken(body.token)
        return sendJson(res, 200, { ok: true, bot: botInfo })
      }

      if (pathname === '/api/bots' && req.method === 'POST') {
        const body = await readJsonBody(req)
        const bot = await manager.createAndStart({
          token: body.token,
          adminId: body.adminId,
          defaultLocale: body.defaultLocale,
          syncCommands: body.syncCommands !== false,
          source: 'web'
        })
        return sendJson(res, 201, { ok: true, bot })
      }

      const actionMatch = pathname.match(/^\/api\/bots\/(\d+)\/(start|stop|sync-commands)$/)
      if (actionMatch && req.method === 'POST') {
        const [, id, action] = actionMatch
        if (action === 'start') {
          const bot = await manager.startBot(id)
          return sendJson(res, 200, { ok: true, bot })
        }
        if (action === 'stop') {
          const bot = await manager.stopBot(id)
          return sendJson(res, 200, { ok: true, bot })
        }
        if (action === 'sync-commands') {
          const result = await manager.syncCommands(id)
          return sendJson(res, 200, { ok: true, ...result })
        }
      }

      const deleteMatch = pathname.match(/^\/api\/bots\/(\d+)$/)
      if (deleteMatch && req.method === 'DELETE') {
        const result = await manager.removeBot(deleteMatch[1])
        return sendJson(res, 200, { ok: true, ...result })
      }

      if (pathname === '/privacy' && req.method === 'GET') {
        const html = fs.existsSync(PRIVACY_FILE) ? fs.readFileSync(PRIVACY_FILE, 'utf8') : ''
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacy Policy</title><style>body{font-family:system-ui,sans-serif;max-width:680px;margin:48px auto;padding:0 20px;line-height:1.65;color:#0f172a;white-space:pre-line}</style></head><body>${html}</body></html>`)
        return
      }

      if (pathname === '/mascot.jpg' && req.method === 'GET') {
        return serveSafeFile(res, path.join(__dirname, 'banners', 'src', 'assets'), 'mascot.jpg')
      }

      if (pathname.startsWith('/banners/') && req.method === 'GET') {
        const fileName = pathname.slice('/banners/'.length)
        return serveSafeFile(res, BANNERS_DIR, fileName)
      }

      if ((pathname === '/' || pathname === '/index.html') && req.method === 'GET') {
        return serveSafeFile(res, WEB_DIR, 'index.html')
      }

      if (req.method === 'GET' && /^\/[a-zA-Z0-9._-]+$/.test(pathname)) {
        return serveSafeFile(res, WEB_DIR, pathname.slice(1))
      }

      return sendJson(res, 404, { error: 'Not found' })
    } catch (err) {
      const status = err.statusCode || 500
      const message = redactBotToken(err.message || 'Internal server error')
      if (status >= 500) log.error(message)
      return sendJson(res, status, { error: message })
    }
  })

  return server
}

function startServer ({ manager, port = parseInt(process.env.APP_PORT, 10) || 3000, host = '0.0.0.0', webhookHandler = null, webhookPath = null }) {
  const server = createAppServer({ manager, webhookHandler, webhookPath })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, () => {
      log.info(`Bot Builder server listening on http://${host}:${port}`)
      resolve(server)
    })
  })
}

module.exports = {
  createAppServer,
  startServer
}
