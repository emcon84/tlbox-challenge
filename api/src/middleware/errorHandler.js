const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message)

  let statusCode = 500
  let errorMessage = 'Internal server error'

  if (err.message.includes('not found') || err.message.includes('404')) {
    statusCode = 404
    errorMessage = err.message
  } else if (err.message.includes('External API')) {
    statusCode = 503
    errorMessage = 'External service unavailable'
  } else if (err.message.includes('Invalid')) {
    statusCode = 400
    errorMessage = err.message
  }

  res.status(statusCode).json({
    error: errorMessage,
    ...(process.env.NODE_ENV === 'development' && { details: err.stack })
  })
}

module.exports = errorHandler
