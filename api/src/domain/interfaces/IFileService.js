/**
 * IFileService - Interfaz para servicio de archivos
 * Clean Architecture: Domain Layer - Interface (Port)
 *
 * Define el contrato para el servicio de archivos
 */

/**
 * @interface IFileService
 */

/**
 * Obtiene todos los archivos con sus datos
 * @param {string} [fileName] - Nombre de archivo específico para filtrar
 * @returns {Promise<FileEntity[]>} - Array de archivos
 */
IFileService.prototype.getFilesData = function (fileName) {
  throw new Error('Method not implemented')
}

/**
 * Obtiene la lista de archivos disponibles
 * @returns {Promise<string[]>} - Array de nombres de archivos
 */
IFileService.prototype.getFileList = function () {
  throw new Error('Method not implemented')
}

module.exports = IFileService
