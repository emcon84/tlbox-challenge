/**
 * ICsvParser - Interfaz para parser de CSV
 * Clean Architecture: Domain Layer - Interface (Port)
 *
 * Define el contrato que debe implementar cualquier parser de CSV
 */

/**
 * @interface ICsvParser
 */

/**
 * Parsea contenido CSV y retorna un array de LineEntity
 * @param {string} csvContent - Contenido del archivo CSV
 * @param {string} fileName - Nombre del archivo
 * @returns {FileEntity} - Archivo con las líneas parseadas
 * @throws {Error} Si el contenido no es válido
 */
ICsvParser.prototype.parse = function (csvContent, fileName) {
  throw new Error('Method not implemented')
}

/**
 * Valida que una línea tenga el formato correcto
 * @param {string[]} fields - Campos de la línea
 * @returns {boolean}
 */
ICsvParser.prototype.isValidLine = function (fields) {
  throw new Error('Method not implemented')
}

module.exports = ICsvParser
