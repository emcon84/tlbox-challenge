/**
 * useFiles Hook Tests
 * Cobertura completa
 */

import { renderHook, waitFor, act } from '@testing-library/react'
import useFiles from '../hooks/useFiles'
import * as filesApi from '../services/filesApi'

// Mock del servicio de API
jest.mock('../services/filesApi')

describe('useFiles Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('inicia con loading true', async () => {
    filesApi.getFilesData.mockImplementation(() => new Promise(() => {}))
    
    const { result } = renderHook(() => useFiles())
    
    expect(result.current.loading).toBe(true)
  })

  it('carga datos exitosamente', async () => {
    const mockData = [
      { file: 'test1.csv', lines: [{ text: 'hello', number: 1, hex: 'a'.repeat(32) }] }
    ]
    filesApi.getFilesData.mockResolvedValue(mockData)

    const { result } = renderHook(() => useFiles())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.files).toEqual(mockData)
    expect(result.current.error).toBeNull()
  })

  it('maneja errores correctamente', async () => {
    filesApi.getFilesData.mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useFiles())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe('Network error')
    expect(result.current.files).toEqual([])
  })

  it('refetch llama a la API nuevamente', async () => {
    const mockData = [{ file: 'test1.csv', lines: [] }]
    filesApi.getFilesData
      .mockResolvedValueOnce(mockData)
      .mockResolvedValueOnce([{ file: 'test2.csv', lines: [] }])

    const { result } = renderHook(() => useFiles())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    // Usar act para el refetch
    await act(async () => {
      await result.current.refetch()
    })

    expect(filesApi.getFilesData).toHaveBeenCalledTimes(2)
  })

  it('filtra por searchTerm', async () => {
    const mockData = [
      { file: 'test1.csv', lines: [{ text: 'hello', number: 1, hex: 'abc' }] },
      { file: 'other.csv', lines: [{ text: 'world', number: 2, hex: 'def' }] }
    ]
    filesApi.getFilesData.mockResolvedValue(mockData)

    const { result, rerender } = renderHook(
      ({ searchTerm }) => useFiles(searchTerm),
      { initialProps: { searchTerm: null } }
    )

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    // Sin filtro - todos los archivos
    expect(result.current.files).toHaveLength(2)

    // Con filtro
    await rerender({ searchTerm: 'test1' })

    await waitFor(() => {
      expect(result.current.files).toHaveLength(1)
    })
    expect(result.current.files[0].file).toBe('test1.csv')
  })
})