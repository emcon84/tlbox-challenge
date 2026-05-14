class FileEntity {
  constructor (fileName, lines = []) {
    this.file = fileName
    this.lines = lines
  }

  addLine (line) {
    if (line && line.isValid()) {
      this.lines.push(line)
    }
  }

  hasData () {
    return this.lines.length > 0
  }

  toJSON () {
    return {
      file: this.file,
      lines: this.lines.map(line => line.toJSON())
    }
  }

  static createEmpty (fileName) {
    return new FileEntity(fileName, [])
  }
}

module.exports = FileEntity
