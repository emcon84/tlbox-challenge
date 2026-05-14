const validateFileName = (req, res, next) => {
  const { fileName } = req.query

  if (fileName) {
    // Permite: letras, números, guiones, puntos, guiones bajos — bloquea path traversal
    const safePattern = /^[a-zA-Z0-9_. -]+$/
    if (!safePattern.test(fileName)) {
      return res.status(400).json({
        error: 'Invalid fileName parameter',
        message: 'fileName contains invalid characters'
      })
    }
    req.query.fileName = fileName.trim()
  }

  next()
}

module.exports = validateFileName
