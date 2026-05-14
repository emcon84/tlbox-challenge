class FilesService {
  constructor (apiClient, csvParser, cache = null) {
    this.apiClient = apiClient
    this.csvParser = csvParser
    this.cache = cache
  }

  async getFilesData (fileName = null) {
    const cacheKey = fileName ? `files_data_${fileName}` : 'files_data_all'

    if (this.cache) {
      const cached = this.cache.get(cacheKey)
      if (cached) {
        console.log(`📦 Cache HIT: ${cacheKey}`)
        return cached
      }
      // Si piden un archivo específico pero tenemos todos cacheados, filtramos en memoria
      if (fileName) {
        const allCached = this.cache.get('files_data_all')
        if (allCached) {
          console.log(`📦 Cache HIT (filtered from all): ${fileName}`)
          return allCached.filter(f => f.file === fileName)
        }
      }
      console.log(`📦 Cache MISS: ${cacheKey}`)
    }

    const fileList = await this.apiClient.getFileList()
    const filesToProcess = fileName ? fileList.filter(f => f === fileName) : fileList

    // Promise.allSettled: todos los archivos se descargan en paralelo.
    // Si uno falla, los demás no se ven afectados (graceful degradation por archivo).
    const settled = await Promise.allSettled(
      filesToProcess.map(async (file) => {
        const csvContent = await this.apiClient.downloadFile(file)
        return this.csvParser.parse(csvContent, file).toJSON()
      })
    )

    const results = settled.map((result, i) => {
      if (result.status === 'fulfilled') return result.value
      console.error(`[FilesService] Error processing ${filesToProcess[i]}:`, result.reason?.message)
      return { file: filesToProcess[i], lines: [] }
    })

    if (this.cache && results.length > 0) {
      this.cache.set(cacheKey, results)
    }

    return results
  }

  async getFileList () {
    const cacheKey = 'file_list'

    if (this.cache) {
      const cached = this.cache.get(cacheKey)
      if (cached) return cached
    }

    const files = await this.apiClient.getFileList()

    if (this.cache) {
      this.cache.set(cacheKey, files)
    }

    return files
  }
}

module.exports = FilesService
