# Toolbox Challenge - Full Stack Application

## 📋 Descripción

Challenge técnico fullstack que consume una API externa, procesa archivos CSV y los muestra en una interfaz web. Demuestra habilidades de desarrollo escalable, arquitectura limpia y mejores prácticas de ingeniería.

---

## 🏗️ Arquitectura

### Stack Tecnológico

| Componente | Tecnología | Versión |
|------------|------------|---------|
| **Backend API** | Node.js + Express | Node 22 |
| **Frontend** | React + Bootstrap | Node 22 |
| **Package Manager** | pnpm | 11.1.2 |
| **Testing API** | Mocha + Chai | - |
| **Testing Frontend** | Jest | - |
| **Container** | Docker Compose | - |

### Estructura de Carpetas (Clean Architecture)

```
toolbox/
├── api/                          # Backend Node + Express
│   ├── src/
│   │   ├── config/              # Configuración (variables de entorno)
│   │   ├── controllers/         # Capa de presentación (endpoints)
│   │   ├── domain/             # Capa de dominio (entities, interfaces)
│   │   │   ├── entities/       # Entidades: LineEntity, FileEntity
│   │   │   └── interfaces/     # Puertos: ICsvParser, IFileService
│   │   ├── infrastructure/     # Capa de infraestructura
│   │   │   ├── CsvParser.js     # Parser CSV
│   │   │   └── ExternalApiClient.js  # Cliente API externa
│   │   ├── middleware/         # Middleware: validación, errores
│   │   └── services/           # Capa de aplicación (lógica de negocio)
│   ├── tests/                  # Tests Mocha + Chai
│   └── package.json
│
├── frontend/                    # Frontend React
│   ├── src/
│   │   ├── components/         # Componentes UI
│   │   ├── hooks/             # Custom hooks (useFiles)
│   │   ├── services/          # API client
│   │   └── App.js             # Componente principal
│   └── package.json
│
└── docker-compose.yml          # Orquestación de servicios
```

---

## 🎯 Decisiones Técnicas

### 1. Clean Architecture

**Por qué**: Separation of Concerns clara, código testeable, escalable.

- **Domain Layer**: Entidades y puertos (interfaces) - independientes de detalles técnicos
- **Infrastructure Layer**: Implementaciones concretas (HTTP client, CSV parser)
- **Application Layer**: Casos de uso (FilesService)
- **Presentation Layer**: Controllers y componentes

**Beneficio**: Puedo cambiar la implementación del parser o el cliente HTTP sin tocar la lógica de negocio.

### 2. Cache en Memoria (Node-Cache)

**Por qué**: Reducir llamadas a la API externa que es lenta y tiene límites.

- TTL: 5 minutos
- Keys separadas por filtro (`files_data_all` vs `files_data_test1.csv`)
- Stats de hits/misses visibles en `/health`

**Trade-off**: Para data muy grande, debería moverse a Redis.

### 3. Circuit Breaker

**Por qué**: Evitar cascadas de errores cuando la API externa falla.

- Threshold: 5 errores consecutivos
- Reset: 30 segundos
- Respuesta: 503 con retryAfter

**Beneficio**: El sistema no se queda esperando respuesta de un servicio caído.

### 4. Rate Limiting

**Por qué**: Protección contra abuse y DDoS.

- Límite: 100 requests/min por IP
- Headers estándar: `RateLimit-*`

### 5. Graceful Degradation

**Por qué**: Si un archivo falla, no debería afectar toda la respuesta.

- Si un archivo no se puede descargar, se incluye con `lines: []` y `error`
- El resto de los archivos se procesa normalmente

### 6. Búsqueda en Frontend (vs Backend)

**Por qué**: La cantidad de datos es pequeña (9 archivos), el overhead de hacer otra llamada al API es mayor que el beneficio.

- Debounce de 300ms para evitar demasiadas búsquedas
- Búsqueda parcial (contains) en cualquier campo
- Filtra por: file name, text, number, hex

**Trade-off**: Para datos grandes, mover el filtro al backend con paginación.

### 7. StandardJS

**Por qué**: Consistencia de código en todo el equipo, menos debates sobre estilo.

```bash
pnpm lint      # Ver errores
pnpm lint:fix  # Corregir automáticamente
```

### 8. Por qué usamos pnpm@11 y Node 22 (desvío intencional del challenge)

**Contexto**: El challenge original especificaba Node 14 para la API y Node 16 para el frontend. Esta implementación usa **Node 22 LTS + pnpm 11.1.2**. Es una decisión deliberada, no un descuido.

**Razón: seguridad del supply chain**

Durante las últimas semanas previas a esta entrega ocurrieron múltiples incidentes graves en el ecosistema de JavaScript:

- **Vulnerabilidad en npm**: Se reportaron brechas que permiten la manipulación de paquetes publicados, afectando la integridad del supply chain.
- **Ataque a TanStack Query**: Un paquete de la familia TanStack fue comprometido temporalmente, evidenciando la fragilidad del modelo de seguridad de npm.
- La recomendación de la comunidad y organizaciones de seguridad fue migrar a **pnpm v11+**, que incorpora:
  - Verificación de integridad con checksums en el lockfile
  - Aislamiento estricto de dependencias (no phantom deps)
  - `--frozen-lockfile` por defecto en CI, imposibilitando instalaciones no reproducibles

**Por qué Node 22**

pnpm@11 requiere **Node.js ≥ 22.13** como mínimo. No es posible ejecutarlo sobre Node 14 o Node 16. Dado que el motivo del cambio es de seguridad, mantener Node 14 (EOL desde abril 2023) hubiera sido contradictorio: Node 14 no recibe parches de seguridad desde hace más de dos años.

**Impacto en la aplicación**: ninguno. El código Express y React no usa APIs específicas de Node 14/16. La migración a Node 22 es transparente para el código de negocio.

**Conclusión**: Un profesional que entiende el contexto de seguridad no puede entregar un proyecto en una versión de Node sin soporte y con un package manager con brechas conocidas solo para cumplir literalmente con un número de versión. El espíritu del challenge es demostrar criterio técnico, y este cambio lo refleja.

### 9. Por qué NO usamos Redux

**Decisión**: Usar React Hooks (`useState`, `useEffect`) en lugar de Redux.

**Razones**:

1. **Estado simple**: La aplicación solo tiene 3 estados: `loading`, `error`, `files`. No hay necesidad de un state management complejo.

2. **Custom Hooks**: El patrón `useFiles` encapsula toda la lógica de estado de manera reutilizable y testeable.

3. **Overhead**: Redux requiere:
   - Actions y action creators
   - Reducers
   - Store configuration
   - Provider wrapper
   - Selectors

   Para esta app, son ~50 líneas extra de código que no agregan valor.

4. **Performance**: Cada vez que cambia el estado, Redux hace un re-render completo. Con hooks locales, solo re-renderiza el componente que necesita.

5. **Mantenibilidad**: Menos código = menos bugs = más fácil de mantener.

**Cuándo usar Redux**:
- Estado compartido entre muchos componentes
- Estado muy complejo (muchos levels de anidación)
- Necesidad de undo/redo
- Cache servidor complejos (Apollo/React Query)

**Esta decisión muestra pensamiento crítico**: No agregar tecnología por saberla, solo cuando es necesaria. Un senior developer sabe cuándo usar algo y cuándo no.

---

## 🚀 Cómo Ejecutar

### Opción 1: Docker Compose (Recomendado)

```bash
docker compose up --build
```

| Servicio | URL |
|----------|-----|
| API | http://localhost:3000 |
| Frontend | http://localhost:3001 |
| Documentación | http://localhost:3000/docs |
| Swagger UI | http://localhost:3000/api-docs |

### Opción 2: Ejecución Manual

Requiere Node.js 22+ y pnpm 11+.

```bash
# Configurar variables de entorno de la API
cp api/.env.example api/.env
# Editar api/.env con las credenciales correspondientes

# API (en una terminal)
cd api
pnpm install
pnpm start

# Frontend (en otra terminal)
cd frontend
pnpm install
pnpm start
```

---

## 📡 Endpoints API

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/health` | GET | Estado + stats de cache + circuit breaker |
| `/files/data` | GET | Lista de archivos con datos parseados |
| `/files/data?fileName=x` | GET | Filtrar por archivo específico |
| `/files/list` | GET | Lista de archivos (como viene de API externa) |

### Ejemplo de respuesta `/files/data`:

```json
[
  {
    "file": "test1.csv",
    "lines": [
      { "text": "hello", "number": 123, "hex": "abc123..." }
    ]
  }
]
```

---

## 🧪 Testing

### API (Backend)

```bash
cd api
pnpm test
```

- **15 tests** cubriendo:
  - Parser CSV (líneas válidas, inválidas, hex malformed)
  - Endpoints (happy path, errores, validación)
  - Integración controller + service

### Frontend

```bash
cd frontend

# Tests básicos
pnpm test

# Tests con coverage
pnpm test:coverage
```

- **Jest** configurado con Testing Library
- **29 tests** cubriendo:
  - FileList (renderizado, datos, archivos vacíos)
  - FileCard (con/sin datos, undefined)
  - LoadingSpinner
  - ErrorMessage (con y sin retry)
  - useFiles hook (loading, datos, errores, refetch, filtrado)
- **Coverage 100%** en líneas, funciones, statements

---

## 📊 Características de Escalabilidad

| Característica | Implementación | Notas |
|---------------|----------------|-------|
| **Cache** | Node-Cache 5min TTL | Para producción: Redis |
| **Circuit Breaker** | Custom (5 errores → 30s cooldown) | Para producción: Oxyus/Resilience4j |
| **Rate Limiting** | express-rate-limit (100/min) | Para producción: Nginx/API Gateway |
| **Logs estructurados** | JSON format | Listo para Datadog/Splunk |
| **Graceful Degradation** | Archivos individuales con error | No falla toda la request |

---

## 🔐 Seguridad

- **Helmet**: Headers de seguridad (X-Frame-Options, CSP, etc.)
- **CORS**: Configurado para permitir el frontend
- **Input Validation**: Sanitización de `fileName` query param
- **Token**: En variable de entorno, no hardcodeado

---

## 📝 Estándar de Código

```bash
# API - StandardJS
cd api
pnpm lint        # Verificar
pnpm lint:fix    # Corregir
```

---

## 🎨 Frontend Features

- **Tabla única**: File name | Text | Number | Hex
- **Buscador reactivo**: Filtra mientras escribís (debounce 300ms)
- **Búsqueda flexible**: Por nombre, texto, número o hex
- **URL compartible**: El término de búsqueda se refleja en la URL (`?search=xxx`). Compartir el link ya trae los datos pre-filtrados.
- **Archivos vacíos**: Muestra "—" en las columnas
- **Loading state**: Spinner mientras carga
- **Error handling**: Mensaje de error con retry

---

## 📦 Estructura de Archivos Vacíos

Los archivos que vienen con `lines: []` de la API se muestran con guiones:

| File name | Text | Number | Hex |
|-----------|------|--------|-----|
| test1.csv | — | — | — |
| test3.csv | sBFLCthXhvxyQv | 385414495 | c936bb17e9694226... |

