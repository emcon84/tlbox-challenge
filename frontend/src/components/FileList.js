/**
 * FileList - Componente para mostrar archivos en una tabla
 * Clean Architecture: Presentation Layer - Component
 * 
 * Muestra una tabla con columnas: File name, Text, Number, Hex
 * Incluye archivos vacíos con guiones
 */

import React from 'react'
import { Table, Container } from 'react-bootstrap'

const FileList = ({ files }) => {
  if (!files || files.length === 0) {
    return (
      <Container className="mt-4">
        <p className="text-muted text-center">No files to display</p>
      </Container>
    )
  }

  // Flatten todos los datos en una sola lista, incluyendo archivos vacíos
  const allLines = []
  files.forEach(fileData => {
    const fileName = fileData.file
    const lines = fileData.lines || []
    
    if (lines.length === 0) {
      // Agregar fila vacía con guiones
      allLines.push({
        file: fileName,
        text: '—',
        number: '—',
        hex: '—'
      })
    } else {
      lines.forEach(line => {
        allLines.push({
          file: fileName,
          text: line.text,
          number: line.number,
          hex: line.hex
        })
      })
    }
  })

  return (
    <Container className="mt-3">
      <Table striped bordered hover responsive>
        <thead className="table-dark">
          <tr>
            <th>File name</th>
            <th>Text</th>
            <th>Number</th>
            <th>Hex</th>
          </tr>
        </thead>
        <tbody>
          {allLines.map((row, index) => (
            <tr key={index}>
              <td><strong>{row.file}</strong></td>
              <td>{row.text === '—' ? <span className="text-muted">—</span> : <code>{row.text}</code>}</td>
              <td>{row.number === '—' ? <span className="text-muted">—</span> : row.number}</td>
              <td>
                {row.hex === '—' 
                  ? <span className="text-muted">—</span>
                  : <code className="text-break" style={{ fontSize: '0.85em' }}>{row.hex}</code>
                }
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  )
}

export default FileList