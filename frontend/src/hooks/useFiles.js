import { useState, useEffect, useMemo } from 'react'
import { getFilesData } from '../services/filesApi'

const useFiles = (searchTerm = null) => {
  const [allFiles, setAllFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchFiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getFilesData(null)
      setAllFiles(data)
    } catch (err) {
      setError(err.message || 'Error fetching files')
      setAllFiles([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  // Client-side search across all fields — avoids a round-trip for each keystroke
  const files = useMemo(() => {
    if (!searchTerm) return allFiles
    const term = searchTerm.toLowerCase()
    return allFiles.filter(fileData => {
      if (fileData.file.toLowerCase().includes(term)) return true
      return (fileData.lines || []).some(line =>
        line.text.toLowerCase().includes(term) ||
        String(line.number).includes(term) ||
        line.hex.toLowerCase().includes(term)
      )
    })
  }, [allFiles, searchTerm])

  return { files, loading, error, refetch: fetchFiles }
}

export default useFiles
