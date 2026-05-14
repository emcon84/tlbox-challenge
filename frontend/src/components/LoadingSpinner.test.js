/**
 * LoadingSpinner Component Tests
 * Cobertura completa
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import LoadingSpinner from '../components/LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renderiza el spinner', () => {
    render(<LoadingSpinner />)
    // El componente usa Spinner de react-bootstrap
    const spinner = screen.getByRole('status')
    expect(spinner).toBeInTheDocument()
  })

  it('renderiza texto de carga', () => {
    render(<LoadingSpinner />)
    expect(screen.getAllByText(/loading/i).length).toBeGreaterThan(0)
  })

  it('tiene la clase correcta', () => {
    const { container } = render(<LoadingSpinner />)
    expect(container.querySelector('.text-center')).toBeInTheDocument()
  })
})