const axios = require('axios')
const config = require('../config')

class ExternalApiClient {
  constructor () {
    this.client = axios.create({
      baseURL: config.externalApiUrl,
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        Accept: 'application/json'
      }
    })
  }

  async getFileList () {
    try {
      const response = await this.client.get('/files')
      return response.data.files || []
    } catch (error) {
      const message = error.response
        ? `External API error: ${error.response.status}`
        : `External API error: ${error.message}`
      throw new Error(message)
    }
  }

  async downloadFile (fileName) {
    try {
      const response = await this.client.get(`/file/${fileName}`)
      return response.data
    } catch (error) {
      if (error.response && error.response.status === 404) {
        throw new Error(`File not found: ${fileName}`)
      }
      const message = error.response
        ? `External API error: ${error.response.status}`
        : `External API error: ${error.message}`
      throw new Error(message)
    }
  }
}

module.exports = ExternalApiClient
