/**
 * FileList Component Tests
 * Cobertura completa
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import FileList from '../components/FileList'

describe('FileList', () => {
  describe('Renderizado', () => {
    it('renderiza mensaje cuando no hay archivos', () => {
      render(<FileList files={[]} />)
      expect(screen.getByText(/no files to display/i)).toBeInTheDocument()
    })

    it('renderiza mensaje cuando files es null', () => {
      render(<FileList files={null} />)
      expect(screen.getByText(/no files to display/i)).toBeInTheDocument()
    })

    it('renderiza mensaje cuando files es undefined', () => {
      render(<FileList files={undefined} />)
      expect(screen.getByText(/no files to display/i)).toBeInTheDocument()
    })
  })

  describe('Con datos', () => {
    const testFiles = [
      {
        file: 'test1.csv',
        lines: [
          { text: 'hello', number: 123, hex: 'abc123def45678901234567890123456' }
        ]
      }
    ]

    it('renderiza nombre del archivo', () => {
      render(<FileList files={testFiles} />)
      expect(screen.getByText('test1.csv')).toBeInTheDocument()
    })

    it('renderiza contenido de línea', () => {
      render(<FileList files={testFiles} />)
      expect(screen.getByText('hello')).toBeInTheDocument()
      expect(screen.getByText('123')).toBeInTheDocument()
    })
  })

  describe('Archivos vacíos', () => {
    const emptyFiles = [
      { file: 'empty.csv', lines: [] },
      { file: 'empty2.csv', lines: [] }
    ]

    it('renderiza archivos vacíos con guiones', () => {
      render(<FileList files={emptyFiles} />)
      // Verificar que aparecen los guiones (texto: —)
      const dashes = screen.getAllByText('—')
      expect(dashes.length).toBe(6) // 2 archivos x 3 columnas = 6 guiones
    })
  })

  describe('Múltiples archivos', () => {
    const multiFiles = [
      {
        file: 'file1.csv',
        lines: [
          { text: 'text1', number: 1, hex: 'a'.repeat(32) },
          { text: 'text2', number: 2, hex: 'b'.repeat(32) }
        ]
      },
      {
        file: 'file2.csv',
        lines: [
          { text: 'text3', number: 3, hex: 'c'.repeat(32) }
        ]
      }
    ]

    it('renderiza todos los archivos', () => {
      render(<FileList files={multiFiles} />)
      expect(screen.getAllByText('file1.csv').length).toBe(2) // 2 líneas
      expect(screen.getByText('file2.csv')).toBeInTheDocument()
    })

    it('renderiza todas las filas', () => {
      render(<FileList files={multiFiles} />)
      expect(screen.getByText('text1')).toBeInTheDocument()
      expect(screen.getByText('text2')).toBeInTheDocument()
      expect(screen.getByText('text3')).toBeInTheDocument()
    })
  })
})