/**
 * FileCard - Componente para mostrar un archivo con sus líneas
 * Clean Architecture: Presentation Layer - Component
 * 
 * Muestra el nombre del archivo y una tabla con los datos
 */

import React from 'react'
import { Card, Table, Badge } from 'react-bootstrap'

const FileCard = ({ fileData = {} }) => {
  const { file, lines = [] } = fileData

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header as="h5" className="bg-primary text-white">
        <span role="img" aria-label="file">📄</span> {file}
        <Badge bg="secondary" className="ms-2">
          {lines.length} lines
        </Badge>
      </Card.Header>
      <Card.Body>
        {lines.length === 0 ? (
          <p className="text-muted">No data available</p>
        ) : (
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <Table striped bordered hover responsive size="sm">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Text</th>
                  <th>Number</th>
                  <th>Hex</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td><code>{line.text}</code></td>
                    <td>{line.number}</td>
                    <td>
                      <code className="text-break" style={{ fontSize: '0.85em' }}>
                        {line.hex}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card.Body>
    </Card>
  )
}

export default FileCard