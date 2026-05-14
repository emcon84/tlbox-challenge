// Jest setup
import '@testing-library/jest-dom'

// Mock global para window.location
Object.defineProperty(window, 'location', {
  value: { href: '' },
  writable: true
})