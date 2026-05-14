/**
 * Tests para CsvParser
 * Clean Architecture: Tests Unitarios
 */

const { assert } = require('chai')
const CsvParser = require('../src/infrastructure/CsvParser')

describe('CsvParser', () => {
  let parser

  beforeEach(() => {
    parser = new CsvParser()
  })

  describe('parse()', () => {
    it('debería parsear un CSV válido', () => {
      const csv = `file,text,number,hex
file1.csv,RgTya,64075909,70ad29aacf0b690b0467fe2b2767f765
file1.csv,AtjW,6,d33a8ca5d36d3106219f66f939774cf5`

      const result = parser.parse(csv, 'file1.csv')

      assert.equal(result.file, 'file1.csv')
      assert.lengthOf(result.lines, 2)
      assert.equal(result.lines[0].text, 'RgTya')
      assert.equal(result.lines[0].number, 64075909)
      assert.equal(result.lines[0].hex, '70ad29aacf0b690b0467fe2b2767f765')
    })

    it('debería ignorar líneas con formato inválido', () => {
      const csv = `file,text,number,hex
file1.csv,RgTya,64075909,70ad29aacf0b690b0467fe2b2767f765
invalid-line
file1.csv,AtjW,6,d33a8ca5d36d3106219f66f939774cf5`

      const result = parser.parse(csv, 'file1.csv')

      assert.lengthOf(result.lines, 2)
    })

    it('debería descartar hex inválido (no es 32 caracteres)', () => {
      const csv = `file,text,number,hex
file1.csv,RgTya,64075909,short
file1.csv,AtjW,6,d33a8ca5d36d3106219f66f939774cf5`

      const result = parser.parse(csv, 'file1.csv')

      assert.lengthOf(result.lines, 1)
      assert.equal(result.lines[0].text, 'AtjW')
    })

    it('debería retornar archivo vacío si el contenido está vacío', () => {
      const result = parser.parse('', 'empty.csv')

      assert.equal(result.file, 'empty.csv')
      assert.lengthOf(result.lines, 0)
    })

    it('debería retornar archivo vacío si el contenido es null', () => {
      const result = parser.parse(null, 'null.csv')

      assert.equal(result.file, 'null.csv')
      assert.lengthOf(result.lines, 0)
    })

    it('debería descartar líneas con hex que contiene caracteres no-hex', () => {
      const csv = `file,text,number,hex
file1.csv,RgTya,64075909,70ad29aacf0b690b0467fe2b2767f76g`

      const result = parser.parse(csv, 'file1.csv')

      assert.lengthOf(result.lines, 0)
    })

    it('debería convertir number a entero', () => {
      const csv = `file,text,number,hex
file1.csv,RgTya,64075909,70ad29aacf0b690b0467fe2b2767f765`

      const result = parser.parse(csv, 'file1.csv')

      assert.equal(result.lines[0].number, 64075909)
      assert.ok(Number.isInteger(result.lines[0].number))
    })
  })

  describe('isValidLine()', () => {
    it('debería retornar true para línea válida', () => {
      const fields = ['file1.csv', 'text', '123', '70ad29aacf0b690b0467fe2b2767f765']
      assert.isTrue(parser.isValidLine(fields))
    })

    it('debería retornar false para línea con campos incompletos', () => {
      const fields = ['file1.csv', 'text', '123']
      assert.isFalse(parser.isValidLine(fields))
    })

    it('debería retornar false para línea con hex inválido', () => {
      const fields = ['file1.csv', 'text', '123', 'short']
      assert.isFalse(parser.isValidLine(fields))
    })
  })
})
