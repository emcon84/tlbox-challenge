const swaggerJsdoc = require('swagger-jsdoc')

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Toolbox Files API',
      version: '1.0.0',
      description: `API REST que obtiene una lista de archivos remotos, descarga cada CSV en paralelo, parsea y valida cada fila, y devuelve JSON estructurado.

Arquitectura

El proyecto sigue Clean Architecture con dependencias que apuntan siempre hacia adentro. La capa de Presentación (controllers) recibe HTTP y delega al servicio. La capa de Aplicación (FilesService) orquesta los casos de uso sin conocer Express ni Axios. La capa de Dominio (LineEntity, FileEntity) contiene las reglas de negocio puras sin dependencias externas. La capa de Infraestructura (ExternalApiClient, CsvParser) implementa los puertos del dominio.

index.js es el composition root: el único archivo que conoce las implementaciones concretas y las inyecta por constructor. Esto hace que cada capa sea testeable de forma independiente.

Decisiones técnicas

Descargas en paralelo con Promise.allSettled: los archivos se descargan concurrentemente en vez de uno por uno. Se eligió allSettled en vez de Promise.all para que el fallo de un archivo no cancele el resto. Cada error degrada de forma aislada a un objeto con lines vacío, sin exponer el mensaje interno al cliente.

Cache en memoria con TTL de 5 minutos: la API externa es lenta y tiene rate limiting. El cache evita round-trips redundantes. Si se pide un archivo específico pero el cache general ya existe, se filtra en memoria sin hacer una nueva llamada de red.

Circuit breaker: cinco errores consecutivos abren el circuito por 30 segundos, previniendo el efecto thundering-herd contra la API upstream cuando está degradada.

Validación de entrada en middleware: el query param fileName se valida contra una allowlist estricta antes de llegar al servicio, bloqueando path traversal y otros intentos de inyección.

Seguridad HTTP: Helmet configura automáticamente los headers X-Frame-Options, Content-Security-Policy, X-Content-Type-Options y Strict-Transport-Security en cada respuesta.`
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Desarrollo local' }
    ],
    components: {
      schemas: {
        Line: {
          type: 'object',
          properties: {
            text: { type: 'string', example: 'RgTya' },
            number: { type: 'integer', example: 64075909 },
            hex: {
              type: 'string',
              example: '70ad29aacf0b690b0467fe2b2767f765',
              description: 'Cadena hexadecimal de exactamente 32 caracteres'
            }
          }
        },
        FileData: {
          type: 'object',
          properties: {
            file: { type: 'string', example: 'test1.csv' },
            lines: {
              type: 'array',
              items: { $ref: '#/components/schemas/Line' },
              description: 'Array vacío cuando el archivo no tiene filas válidas o falló la descarga'
            }
          }
        },
        HealthStatus: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            cache: {
              type: 'object',
              properties: {
                hits: { type: 'integer' },
                misses: { type: 'integer' },
                keys: { type: 'integer' }
              }
            },
            circuitBreaker: {
              type: 'object',
              properties: {
                errorCount: { type: 'integer' },
                isOpen: { type: 'boolean' }
              }
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Servicio externo no disponible' }
          }
        }
      }
    },
    paths: {
      '/files/data': {
        get: {
          summary: 'Obtener datos de archivos parseados',
          description: 'Obtiene la lista de archivos de la API externa, descarga cada CSV en paralelo con Promise.allSettled, valida cada fila contra las reglas del dominio y devuelve el resultado estructurado. Reglas de validación: cada fila debe tener exactamente 4 campos (file, text, number, hex), number debe ser un entero válido y hex debe tener exactamente 32 caracteres hexadecimales. Las filas inválidas se descartan silenciosamente. Los resultados se cachean 5 minutos por clave de filtro.',
          tags: ['Archivos'],
          parameters: [
            {
              name: 'fileName',
              in: 'query',
              required: false,
              description: 'Filtra los resultados a un único archivo. Solo se permiten caracteres alfanuméricos, puntos, guiones, guiones bajos y espacios. El path traversal se bloquea a nivel middleware.',
              schema: { type: 'string', example: 'test1.csv' }
            }
          ],
          responses: {
            200: {
              description: 'Datos parseados correctamente. Los archivos que fallaron en la descarga se incluyen con lines vacío. El error se registra solo en el servidor.',
              content: {
                'application/json': {
                  schema: { type: 'array', items: { $ref: '#/components/schemas/FileData' } },
                  example: [
                    { file: 'test1.csv', lines: [{ text: 'RgTya', number: 64075909, hex: '70ad29aacf0b690b0467fe2b2767f765' }] },
                    { file: 'test2.csv', lines: [] }
                  ]
                }
              }
            },
            400: {
              description: 'El parámetro fileName contiene caracteres inválidos.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
            },
            429: {
              description: 'Rate limit excedido. Máximo 100 requests por minuto por IP.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
            },
            503: {
              description: 'Circuit breaker abierto por 5 fallos consecutivos, o API externa no disponible.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
            }
          }
        }
      },
      '/files/list': {
        get: {
          summary: 'Obtener lista de archivos disponibles',
          description: 'Devuelve la lista cruda de nombres de archivos reportada por la API externa. Útil para construir el filtro fileName en /files/data.',
          tags: ['Archivos'],
          responses: {
            200: {
              description: 'Lista de nombres de archivos disponibles.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      files: { type: 'array', items: { type: 'string' }, example: ['test1.csv', 'test2.csv'] }
                    }
                  }
                }
              }
            },
            503: {
              description: 'API externa no disponible.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
            }
          }
        }
      },
      '/health': {
        get: {
          summary: 'Health check',
          description: 'Estado del servicio con diagnósticos del cache y del circuit breaker. Docker Compose lo usa para determinar si la API está lista antes de levantar el frontend.',
          tags: ['Operaciones'],
          responses: {
            200: {
              description: 'Servicio funcionando correctamente.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/HealthStatus' } } }
            }
          }
        }
      }
    }
  },
  apis: []
}

module.exports = swaggerJsdoc(options)
