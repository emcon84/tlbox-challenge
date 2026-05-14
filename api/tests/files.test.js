/**
 * Tests para endpoints de archivos
 * Clean Architecture: Tests de Integración
 */

const { assert } = require('chai')
const request = require('supertest')
const sinon = require('sinon')

// Importar app y servicio
const app = require('../src/index')
const FilesService = require('../src/services/FilesService')

describe('API Endpoints', () => {
  let sandbox

  beforeEach(() => {
    sandbox = sinon.createSandbox()
  })

  afterEach(() => {
    sandbox.restore()
  })

  describe('GET /files/data', () => {
    it('debería retornar datos de archivos', async () => {
      const mockData = [
        {
          file: 'file1.csv',
          lines: [
            { text: 'RgTya', number: 64075909, hex: '70ad29aacf0b690b0467fe2b2767f765' }
          ]
        }
      ]

      sandbox.stub(FilesService.prototype, 'getFilesData').resolves(mockData)

      const response = await request(app)
        .get('/files/data')
        .expect(200)

      assert.isArray(response.body)
      assert.equal(response.body[0].file, 'file1.csv')
    })

    it('debería filtrar por fileName cuando se provee query param', async () => {
      const mockData = [
        {
          file: 'file1.csv',
          lines: [{ text: 'test', number: 1, hex: '70ad29aacf0b690b0467fe2b2767f765' }]
        }
      ]

      const getFilesDataStub = sandbox.stub(FilesService.prototype, 'getFilesData').resolves(mockData)

      await request(app)
        .get('/files/data?fileName=file1.csv')
        .expect(200)

      assert.isTrue(getFilesDataStub.calledWith('file1.csv'))
    })

    it('debería rechazar fileName con caracteres inválidos', async () => {
      const response = await request(app)
        .get('/files/data?fileName=../etc/passwd')
        .expect(400)

      assert.equal(response.body.error, 'Invalid fileName parameter')
    })
  })

  describe('GET /files/list', () => {
    it('debería retornar lista de archivos', async () => {
      const mockFiles = ['file1.csv', 'file2.csv']
      sandbox.stub(FilesService.prototype, 'getFileList').resolves(mockFiles)

      const response = await request(app)
        .get('/files/list')
        .expect(200)

      assert.deepEqual(response.body, { files: mockFiles })
    })
  })

  describe('GET /health', () => {
    it('debería retornar status ok', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200)

      assert.equal(response.body.status, 'ok')
    })
  })
})
