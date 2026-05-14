/**
 * filesController - Controlador de archivos
 * Clean Architecture: Presentation Layer (Controller)
 *
 * Factory pattern: recibe dependencias por inyección desde index.js.
 * Elimina la dependencia circular que existía con require('../index').
 *
 * @param {FilesService} filesService
 * @param {Function} recordError - callback del circuit breaker
 */
const createFilesController = (filesService, recordError) => {
  const getFilesData = async (req, res, next) => {
    try {
      const { fileName } = req.query
      const data = await filesService.getFilesData(fileName)
      res.json(data)
    } catch (error) {
      recordError()
      next(error)
    }
  }

  const getFileList = async (req, res, next) => {
    try {
      const files = await filesService.getFileList()
      res.json({ files })
    } catch (error) {
      next(error)
    }
  }

  return { getFilesData, getFileList }
}

module.exports = createFilesController
