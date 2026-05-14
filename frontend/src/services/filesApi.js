import axios from 'axios'

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000'

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

export const getFilesData = async (fileName = null) => {
  const params = fileName ? { fileName } : {}
  const response = await apiClient.get('/files/data', { params })
  return response.data
}

export const getFileList = async () => {
  const response = await apiClient.get('/files/list')
  return response.data
}

export default apiClient
