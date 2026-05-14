/**
 * LoadingSpinner - Componente de spinner de carga
 * Clean Architecture: Presentation Layer - Component
 * 
 * Muestra indicador de carga usando Bootstrap Spinner
 */

import React from 'react'
import { Spinner, Container } from 'react-bootstrap'

const LoadingSpinner = () => {
  return (
    <Container className="text-center mt-5">
      <Spinner animation="border" role="status" variant="primary">
        <span className="visually-hidden">Loading...</span>
      </Spinner>
      <p className="mt-3">Loading files...</p>
    </Container>
  )
}

export default LoadingSpinner