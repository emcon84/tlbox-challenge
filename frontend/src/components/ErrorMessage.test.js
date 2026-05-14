/**
 * ErrorMessage Component Tests
 * Cobertura completa
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import ErrorMessage from '../components/ErrorMessage'

describe('ErrorMessage', () => {
  it('renderiza mensaje de error', () => {
    const errorMsg = 'Something went wrong'
    render(<ErrorMessage message={errorMsg} />)
    expect(screen.getByText('Error')).toBeInTheDocument()
    expect(screen.getByText(errorMsg)).toBeInTheDocument()
  })

  it('muestra botón de retry cuando onRetry existe', () => {
    const mockRetry = jest.fn()
    render(<ErrorMessage message="Error" onRetry={mockRetry} />)
    const button = screen.getByText('Try Again')
    expect(button).toBeInTheDocument()
  })

  it('no muestra botón de retry cuando onRetry no existe', () => {
    render(<ErrorMessage message="Error" />)
    expect(screen.queryByText('Try Again')).not.toBeInTheDocument()
  })

  it('llama a onRetry cuando se hace click', () => {
    const mockRetry = jest.fn()
    render(<ErrorMessage message="Error" onRetry={mockRetry} />)
    screen.getByText('Try Again').click()
    expect(mockRetry).toHaveBeenCalledTimes(1)
  })

  it('renderiza con variant danger', () => {
    const { container } = render(<ErrorMessage message="Error" />)
    expect(container.querySelector('.alert-danger')).toBeInTheDocument()
  })
})