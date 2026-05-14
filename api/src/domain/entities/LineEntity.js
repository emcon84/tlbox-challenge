class LineEntity {
  constructor (text, number, hex) {
    this.text = text
    this.number = number
    this.hex = hex
  }

  isValidHex () {
    return /^([a-fA-F0-9]{32})$/.test(this.hex)
  }

  isValid () {
    return (
      typeof this.text === 'string' &&
      typeof this.number === 'number' &&
      Number.isInteger(this.number) &&
      this.isValidHex()
    )
  }

  static fromFields (fields) {
    if (!fields || fields.length !== 3) return null
    const [text, numberStr, hex] = fields
    const number = parseInt(numberStr, 10)
    if (isNaN(number)) return null
    return new LineEntity(text.trim(), number, hex.trim())
  }

  toJSON () {
    return { text: this.text, number: this.number, hex: this.hex }
  }
}

module.exports = LineEntity
