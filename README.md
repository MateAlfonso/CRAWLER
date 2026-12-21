# Search Service

Extrae información de sitios web (crawling), la guarda y permite buscarla. Trabajo práctico de IAW.

## Levantar la aplicación

Requisitos: Docker con Compose y las credenciales de Auth0.

```bash
git clone git@github.com:MateAlfonso/CRAWLER.git
cd CRAWLER
cp .env.example .env      # completar con los valores de Auth0
docker compose up --build
```

| Servicio | URL |
|---|---|
| Aplicación | http://localhost:3001 |
| Búsqueda | http://localhost:3002/search |
| Documentación de la API (Swagger) | http://localhost:3000/docs |

### Configurar Auth0

Solo hace falta si no se cuenta con un `.env` ya completo.

1. **Applications → APIs → Create API**, con identifier `https://search-service-api` (es `AUTH0_AUDIENCE`).
2. **Applications → Create Application → Regular Web Application**. De ahí salen el dominio, el Client ID y el Client Secret.
3. En esa aplicación:
   - Allowed Callback URLs: `http://localhost:3001/auth/callback`
   - Allowed Logout URLs: `http://localhost:3001/login`
4. **Authentication → Social**: habilitar Google para la aplicación.
5. `AUTH0_SECRET`: generarlo con `openssl rand -hex 32`.

## Uso

1. Iniciar sesión (con Google o email). La cuenta se crea en el primer ingreso.
2. **Nuevo Crawler**: registrar un sitio, por ejemplo `https://books.toscrape.com` con 2 niveles. Los scripts por defecto funcionan.
3. **Snapshots**: a los pocos segundos aparece la primera corrida. **Ver documentos** muestra lo extraído. **Crawlear ahora** pide otra sin esperar la frecuencia.
4. **API Key**: copiar la clave y buscar:

```bash
curl "http://localhost:3002/search?q=palabra1+palabra2" -H "Authorization: <API Key>"
```

Devuelve los documentos que contienen **todas** las palabras, tomando el último snapshot completo de cada sitio (hasta 100, por relevancia). Responde 401 si la clave no es válida y 400 si falta `q`.

### Scripts de un sitio

Reciben `request.url` y `response.body` (el HTML), y tienen disponible `cheerio`. Son síncronos.

```js
// Obligatorio. Devuelve un array de objetos, con los campos que se quieran.
function extract(request, response) {
  const $ = cheerio.load(response.body);
  return [{ name: $('title').text(), url: request.url }];
}

// Opcional. Devuelve los links a seguir; si está vacío, son todos los <a href>.
function pageResolver(request, response) {
  const $ = cheerio.load(response.body);
  const links = [];
  $('a').each(function () { links.push(this.href); });
  return links;
}
```

## Arquitectura

```
navegador ──→ web (Next.js) ── /api/* ──→ api (NestJS) ──┐
app externa ─────────────────→ search (NestJS) ──────────┼──→ MongoDB
                               crawler (NestJS) ─────────┘
```

| Servicio | Responsabilidad |
|---|---|
| `web` | Aplicación de administración y login |
| `api` | Sitios, snapshots, documentos y cuenta. Requiere el token de Auth0 |
| `crawler` | Visita los sitios según su frecuencia y guarda los snapshots. No expone HTTP |
| `search` | `GET /search`, autorizado con el API Key |

`api`, `crawler` y `search` son procesos independientes que comparten código (`api/`) e imagen.

### Decisiones

- **Microservicios con código compartido**: los tres usan los mismos modelos de Mongo. Separar los procesos permite escalarlos y que se caigan por separado; duplicar los modelos solo agregaría trabajo.
- **Agenda en la base**: cada sitio guarda `nextRunAt`. El crawler consulta cada 5 segundos y, en una única operación atómica, toma un sitio vencido y agenda su próxima visita. Con varias réplicas no se repiten visitas y no hace falta una cola.
- **Recorrido por niveles (BFS)**: el nivel 1 es la home. No repite URLs ni sale del host del sitio.
- **Scripts aislados**: son código arbitrario del usuario, así que corren en un isolate de V8 propio (`isolated-vm`), sin acceso a Node, red ni archivos, con límite de 128 MB y 5 segundos.
- **Índice `$text` comodín**: los campos de cada documento los define el script, por lo que se indexan todos.
- **Snapshot anterior como respaldo**: si una corrida falla, la búsqueda sigue usando el último completo.

### Limitaciones

- No ejecuta el JavaScript de las páginas: un sitio que se arma en el navegador se ve vacío.
- Por corrida, hasta 200 páginas o 10 minutos. Cada proceso crawlea un sitio a la vez.
- No respeta `robots.txt` ni reintenta páginas caídas (quedan listadas en el snapshot).
- No bloquea direcciones de redes internas: cualquier usuario logueado puede registrar una URL que solo el servidor alcance. En producción habría que filtrarlas.

## Desarrollo y tests

Requiere Node 24.

```bash
docker compose up -d mongo
cd api && npm ci && cp .env.example .env   # completar Auth0
npm run start:dev                          # API
npm run build && npm run start:crawler     # en otra terminal
npm run start:search                       # en otra terminal
cd ../web && npm ci && cp .env.example .env.local && npm run dev
```

En `api/`: `npm test` (unitarios) y `npm run test:e2e` (registrar → crawlear → buscar; necesita el Mongo de arriba y usa una base aparte).

## Deploy en Coolify

1. Crear un recurso desde el repositorio, con build pack **Docker Compose** y archivo `/docker-compose.yml`.
2. Asignar los dominios indicando el puerto interno: `web` → `https://<dominio-web>:3001`, `search` → `https://<dominio-search>:3002`. Los demás servicios no llevan dominio.
3. Cargar las variables de `.env.example`, con `APP_BASE_URL=https://<dominio-web>` y `SEARCH_URL=https://<dominio-search>` (sin puerto ni barra final).
4. En Auth0, agregar `https://<dominio-web>/auth/callback` y `https://<dominio-web>/login` a las URLs permitidas.
5. Deploy.
