/**
 * ErrorMessage - Componente para mostrar errores
 * Clean Architecture: Presentation Layer - Component
 * 
 * Muestra mensaje de error usando Bootstrap Alert
 */

import React from 'react'
import { Alert, Container } from 'react-bootstrap'

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <Container className="mt-4">
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{message}</p>
        {onRetry && (
          <>
            <hr />
            <p className="mb-0">
              <button 
                className="btn btn-outline-danger btn-sm"
                onClick={onRetry}
              >
                Try Again
              </button>
            </p>
          </>
        )}
      </Alert>
    </Container>
  )
}

export default ErrorMessage