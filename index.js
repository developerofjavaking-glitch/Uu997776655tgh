require('dotenv').config({ path: './.env' })

const { requireBotToken, requireMongoUri } = require('./bot/preflight')

for (const check of [requireBotToken(), requireMongoUri()]) {
  if (!check.ok) {
    console.warn(`! ${check.name} — ${check.detail} (continuing in web builder mode)`)
  }
}

require('./bot')
