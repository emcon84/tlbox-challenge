import React, { useState, useEffect } from 'react'
import { Container, Navbar, Nav, Form, InputGroup, Button, Row, Col } from 'react-bootstrap'
import useFiles from './hooks/useFiles'
import LoadingSpinner from './components/LoadingSpinner'
import ErrorMessage from './components/ErrorMessage'
import FileList from './components/FileList'

const App = () => {
  const [searchTerm, setSearchTerm] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('search') || ''
  })
  const [filter, setFilter] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('search') || null
  })

  const { files, loading, error, refetch } = useFiles(filter)

  useEffect(() => {
    const timer = setTimeout(() => {
      const newFilter = searchTerm.trim() || null
      setFilter(newFilter)

      const params = new URLSearchParams(window.location.search)
      if (newFilter) {
        params.set('search', newFilter)
      } else {
        params.delete('search')
      }
      const newUrl = params.toString()
        ? `${window.location.pathname}?${params.toString()}`
        : window.location.pathname
      window.history.replaceState(null, '', newUrl)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const handleClear = () => {
    setSearchTerm('')
    setFilter(null)
  }

  return (
    <>
      <Navbar bg="dark" variant="dark" className="mb-4">
        <Container>
          <Navbar.Brand href="#">
            <span role="img" aria-label="box">📦</span> Toolbox - Files Viewer
          </Navbar.Brand>
          <Nav className="ms-auto">
            <Nav.Link
              href={`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/docs`}
              target="_blank"
              rel="noopener noreferrer"
            >
              📄 Docs
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Container>
        <Row className="mb-4">
          <Col md={8} lg={6}>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Search file, text, number or hex..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <Button variant="outline-secondary" onClick={handleClear}>
                  Clear
                </Button>
              )}
            </InputGroup>
          </Col>
        </Row>

        {loading && <LoadingSpinner />}
        {error && <ErrorMessage message={error} onRetry={() => setFilter(filter)} />}
        {!loading && !error && <FileList files={files} />}
      </Container>

      <footer className="mt-5 py-3 bg-light text-center">
        <Container>
          <p className="text-muted mb-0">Toolbox Challenge - Full Stack Developer</p>
        </Container>
      </footer>
    </>
  )
}

export default App
