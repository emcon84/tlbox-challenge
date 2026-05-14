const LineEntity = require('../domain/entities/LineEntity')
const FileEntity = require('../domain/entities/FileEntity')

class CsvParser {
  parse (csvContent, fileName) {
    if (!csvContent || typeof csvContent !== 'string') {
      return FileEntity.createEmpty(fileName)
    }

    const lines = csvContent.trim().split('\n')
    const fileEntity = new FileEntity(fileName, [])

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      const fields = line.split(',')
      if (fields.length !== 4) continue

      const lineEntity = LineEntity.fromFields(fields.slice(1))
      if (lineEntity && lineEntity.isValid()) {
        fileEntity.addLine(lineEntity)
      }
    }

    return fileEntity
  }

  isValidLine (fields) {
    if (!fields || fields.length !== 4) return false
    const lineEntity = LineEntity.fromFields(fields.slice(1))
    return lineEntity && lineEntity.isValid()
  }
}

module.exports = CsvParser
