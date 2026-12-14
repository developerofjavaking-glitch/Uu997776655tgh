const mongoose = require('mongoose')
const log = require('../utils/logger').scope('mongo')
const { redactErrorToken } = require('../utils/telegram-error')

// Mongoose 5 never stripped unknown keys from query filters. Keep that
// behaviour explicitly so an upgrade can't silently turn a filter on a
// non-schema path into a match-everything query.
mongoose.set('strictQuery', false)
// Fail fast instead of buffering forever when MongoDB is offline.
mongoose.set('bufferCommands', false)

// mongodb+srv:// URIs resolve their own hosts; directConnection only makes
// sense for a plain single-host mongodb:// URI.
const isSrvUri = (uri) => uri && uri.startsWith('mongodb+srv://')

const mainUri = process.env.MONGODB_URI
const connection = mongoose.createConnection()

if (mainUri && /^mongodb(\+srv)?:\/\//.test(mainUri)) {
  connection.openUri(mainUri, {
    ...(isSrvUri(mainUri) ? {} : { directConnection: true }),
    autoIndex: false,
    maxPoolSize: parseInt(process.env.MONGO_POOL_SIZE, 10) || 50,
    minPoolSize: parseInt(process.env.MONGO_POOL_MIN, 10) || 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    retryWrites: true,
    retryReads: true
  }).catch((error) => {
    log.warn('MongoDB unavailable — falling back to in-memory store:', redactErrorToken(error))
  })
} else {
  log.warn('MONGODB_URI not set — using in-memory store (data resets on restart)')
}

// The URI's password stays out of the log.
connection.on('error', (error) => log.error('connection error:', redactErrorToken(error)))
connection.on('disconnected', () => log.warn('disconnected'))
connection.on('reconnected', () => log.info('reconnected'))

module.exports = {
  connection,
  isMongoConfigured: () => Boolean(mainUri && /^mongodb(\+srv)?:\/\//.test(mainUri)),
  isMongoConnected: () => connection.readyState === 1
}
