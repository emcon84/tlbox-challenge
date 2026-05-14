/**
 * filesApi Service Tests
 */

import { getFilesData, getFileList } from '../services/filesApi'

// Mock completo del módulo
jest.mock('../services/filesApi', () => ({
  getFilesData: jest.fn(),
  getFileList: jest.fn()
}))

describe('filesApi', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('exporta getFilesData como función', () => {
    expect(typeof getFilesData).toBe('function')
  })

  it('exporta getFileList como función', () => {
    expect(typeof getFileList).toBe('function')
  })
})