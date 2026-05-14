/**
 * FileCard Component Tests
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import FileCard from '../components/FileCard'

describe('FileCard', () => {
  const mockFileData = {
    file: 'test.csv',
    lines: [
      { text: 'hello', number: 123, hex: 'abc123def45678901234567890123456' },
      { text: 'world', number: 456, hex: 'def456abc78901234567890123456789' }
    ]
  }

  it('renderiza el nombre del archivo', () => {
    render(<FileCard fileData={mockFileData} />)
    expect(screen.getByText('test.csv')).toBeInTheDocument()
  })

  it('renderiza el badge con cantidad de líneas', () => {
    render(<FileCard fileData={mockFileData} />)
    expect(screen.getByText('2 lines')).toBeInTheDocument()
  })

  it('renderiza las líneas de datos', () => {
    render(<FileCard fileData={mockFileData} />)
    expect(screen.getByText('hello')).toBeInTheDocument()
    expect(screen.getByText('world')).toBeInTheDocument()
  })

  it('renderiza mensaje cuando no hay líneas', () => {
    const emptyFile = { file: 'empty.csv', lines: [] }
    render(<FileCard fileData={emptyFile} />)
    expect(screen.getByText(/no data available/i)).toBeInTheDocument()
  })

  it('maneja fileData undefined con default', () => {
    const { container } = render(<FileCard fileData={undefined} />)
    // Verifica que no crashea y renderiza algo
    expect(container.querySelector('.card')).toBeInTheDocument()
  })
})