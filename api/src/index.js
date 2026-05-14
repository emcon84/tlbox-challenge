const path = require('path')
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
const NodeCache = require('node-cache')
const swaggerUi = require('swagger-ui-express')

const config = require('./config')
const swaggerSpec = require('./docs/swagger')
const ExternalApiClient = require('./infrastructure/ExternalApiClient')
const CsvParser = require('./infrastructure/CsvParser')
const FilesService = require('./services/FilesService')
const createFilesController = require('./controllers/filesController')
const validateFileName = require('./middleware/validateFileName')
const errorHandler = require('./middleware/errorHandler')

// --- Composition root: única capa que conoce las implementaciones concretas ---
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 })
const filesService = new FilesService(new ExternalApiClient(), new CsvParser(), cache)

// --- Rate limiting ---
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Too Many Requests', message: 'Rate limit exceeded. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false
})

// --- Request logger (structured) ---
const requestLogger = (req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} - ${Date.now() - start}ms`)
    }
  })
  next()
}

// --- Circuit breaker ---
let errorCount = 0
let lastErrorTime = 0
const ERROR_THRESHOLD = 5
const CIRCUIT_RESET_TIME = 30000

const circuitBreaker = (req, res, next) => {
  const now = Date.now()
  if (now - lastErrorTime > CIRCUIT_RESET_TIME) errorCount = 0
  if (errorCount >= ERROR_THRESHOLD) {
    return res.status(503).json({
      error: 'Service Unavailable',
      message: 'Circuit breaker open. Please try again later.',
      retryAfter: Math.ceil((CIRCUIT_RESET_TIME - (now - lastErrorTime)) / 1000)
    })
  }
  next()
}

const recordError = () => {
  errorCount++
  lastErrorTime = Date.now()
}

// --- App ---
const app = express()

app.use(helmet())
app.use(cors())
app.use(limiter)
app.use(requestLogger)
app.use(express.json())

app.get('/docs', (req, res) => {
  res.sendFile(path.join(__dirname, 'docs', 'index.html'))
})
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.get('/health', (req, res) => {
  const stats = cache.getStats()
  res.json({
    status: 'ok',
    cache: { hits: stats.hits, misses: stats.misses, keys: Object.keys(cache.data || {}).length },
    circuitBreaker: { errorCount, isOpen: errorCount >= ERROR_THRESHOLD }
  })
})

const filesController = createFilesController(filesService, recordError)
app.get('/files/data', circuitBreaker, validateFileName, filesController.getFilesData)
app.get('/files/list', circuitBreaker, filesController.getFileList)

app.use(errorHandler)

module.exports = app

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`🚀 API running on port ${config.port}`)
    console.log(`📖 Docs: http://localhost:${config.port}/api-docs`)
  })
}
