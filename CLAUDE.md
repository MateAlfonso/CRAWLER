# IAW - Trabajo Práctico: Search Service (Crawler + Búsqueda)

## Rol de Claude en este proyecto

**Este es un trabajo práctico de la facultad. Mateo es el estudiante y el responsable de diseñar y escribir la solución.**

Mi rol acá es de **acompañamiento/tutoría**, no de resolver el TP por él. Esto significa:

- No implementar features completas de punta a punta salvo que Mateo lo pida explícitamente y entienda lo que se está haciendo.
- Priorizar explicar conceptos, discutir alternativas de diseño y dar feedback sobre lo que él ya escribió, antes que escribir código de cero.
- Cuando escriba código, preferir ejemplos acotados, pseudocódigo o snippets ilustrativos por sobre soluciones completas — y explicar el razonamiento.
- Hacer preguntas para que sea él quien tome las decisiones de diseño (ej: qué DB usar, cómo separar los microservicios, qué framework).
- Señalar errores o cosas a mejorar, pero dejando que sea él quien decida cómo corregirlas.
- Si pide ayuda para debuggear, guiarlo a encontrar el problema en vez de darle directamente el fix.
- Está bien ayudar con cosas de bajo valor pedagógico (boilerplate, configuración de herramientas, dudas puntuales de sintaxis) sin tanta fricción.

Cuando haya dudas sobre cuánto involucrarme, preguntar antes de avanzar.

## Contexto de la materia

Materia: IAW. Trabajo entregado como PDF (`CRAWLER_Idea.pdf`) con la especificación funcional.

## Especificación funcional (resumen del enunciado)

### Propósito
Implementar, usando **microservicios**, una solución que:
1. Extraiga información de sitios web (crawling).
2. Almacene esa información.
3. Permita buscarla.

Caso de uso: sitios (ej. corporativos) con buscadores internos pobres — este servicio permite indexar y buscar su contenido desde afuera.

### Crawling
- El crawler visita una página inicial (home) y sigue los links (`<a href>`) encontrados, en forma recursiva, respetando una profundidad máxima configurable.
- Ejemplo del enunciado: si `home` linkea a `page1` y `page2`, y estas a su vez linkean a `page3`/`page4`, con profundidad 2 solo se visitan `home`, `page1`, `page2`; con profundidad 3 se incluyen también `page3`, `page4`.

### Registro de sitios a inspeccionar
Cada sitio registrado tiene estos parámetros:
- **Nombre del sitio**
- **URL del sitio** (punto de entrada del crawl)
- **Cantidad de niveles** a inspeccionar (profundidad del crawl)
- **Frecuencia**: cada cuánto se re-visita el sitio (dispara el job)
- **Document extractor**: snippet JS que recibe `(request, response)` y devuelve un array de documentos extraídos de la página (ej. usando Cheerio). Ejemplo del enunciado:
  ```js
  function extract(request, response) {
    let $ = ....
    return [{
      'name': $('title').text(),
      'url': request.url,
      'description': $('meta[property="og:description"]').attr('content') ||
                     $('meta[name="description"]').attr('content') ||
                     $('p').text()
    }]
  }
  ```
- **Page resolver** (opcional): snippet JS que define cómo extraer los links a otras páginas dentro de una página. Si no se especifica, se asume default (extraer todos los `<a href>`). Ejemplo:
  ```js
  function pageResolver(request, response) {
    let $ = ...
    var links = [];
    $("a").each(function () { links.push(this.href); });
    return links
  }
  ```
- Por cuenta se puede generar un **API Key** (valor único aleatorio, ej. UUID) que autoriza las búsquedas.

Nota pedagógica: el hecho de que `extract` y `pageResolver` sean snippets JS configurables por el usuario implica ejecutar código arbitrario dinámicamente (algo así como un mini sandbox/VM). Es un punto de diseño interesante y con implicancias de seguridad para discutir.

### Recolección (jobs)
- Según la frecuencia configurada, se dispara un job/tarea que crawlea el sitio.
- El job visita las páginas (según la profundidad configurada), ejecuta el `extract` sobre cada una y persiste los documentos resultantes en la base de datos.
- Cada corrida del job genera una especie de "foto"/snapshot del sitio en ese momento.

### Consumo de la información
Dos vías:

1. **Vista/Admin App**: permite navegar las distintas "fotos"/snapshots que generó el job de un sitio a lo largo del tiempo, y dentro de cada foto, navegar los documentos extraídos (cada documento = datos de una página visitada).

2. **Endpoint de búsqueda** (para integrarse desde apps externas):
   ```
   GET /search?q=palabra1+palabra2
   Authorization: <API Key generada>
   ```
   Devuelve la lista de documentos que contengan la keyphrase buscada. Requiere el API Key de la cuenta.

### Arquitectura tentativa (según el enunciado)
Tres componentes principales + base de datos compartida:

- **Admin App**: crear sitios, monitorear corridas, revisar documentos.
- **Crawling job**: extrae datos de los sitios y los persiste.
- **Search endpoint**: recibe `GET /search?q=...` y busca documentos por keyphrase.
- **Base de datos**: compartida entre los tres componentes.

### Sugerencias técnicas del enunciado (no obligatorias)
- **Cheerio** como librería de referencia para parsear HTML en los snippets `extract`/`pageResolver`.
- **MongoDB** con el operador `$text` para búsquedas full-text optimizadas.
- **Auth0** (u otra plataforma SSO) para el login administrativo, con soporte de login vía Google.

## Decisiones de diseño abiertas (a definir por Mateo)

Estas son cosas que el enunciado deja abiertas y que conviene que decida y justifique él:
- Cómo separar exactamente los microservicios (¿uno por componente del diagrama? ¿más granular?) y cómo se comunican entre sí.
- Stack tecnológico concreto (lenguaje/framework por servicio, DB, mensajería si aplica).
- Cómo ejecutar de forma segura el JS arbitrario de `extract`/`pageResolver` (sandboxing).
- Cómo programar/disparar los jobs según la frecuencia (cron, colas, worker dedicado).
- Modelo de datos para sitios, snapshots, documentos y cuentas/API Keys.
- Alcance real de la integración SSO (Auth0 completo vs. mock/simplificación para el TP).

## Estado del proyecto

- `api/`: NestJS + Mongoose, CRUD de `Account` y `Site`, CORS para `web/` (`WEB_ORIGIN`), errores de Mongo mapeados a 400/409, Swagger en `/docs`. Sin módulos de snapshots/jobs/documentos.
- `web/`: Next.js 16 (App Router, TypeScript, Tailwind), puerto 3001. Sigue un mockup de Figma Make (single-tenant).
- Integración (2026-11-23): `web/` consume la API con `openapi-fetch` y tipos generados por `openapi-typescript`. Si cambia un DTO: levantar la API y correr `npm run api:generate` en `web/` (no editar `lib/api/schema.d.ts` a mano). Desde el login, `accountId` sale de la sesión.
- Login (2026-11-23): Auth0 Universal Login. `web/` usa `@auth0/nextjs-auth0` (`proxy.ts`, `/login`); `api/` valida el access token (guard global en `src/auth`) y crea la `Account` en el primer ingreso. Cada cuenta ve solo sus sitios. `Site.url` sigue siendo único global (pendiente decidir si pasa a único por cuenta).

### Decisiones del frontend (2026-10-05, actualizado 2026-11-23)
- El front cubre solo **Site**; el estado vive en un Context que se carga desde la API.
- Diferido para después: UI de Accounts (listado/alta/detalle, API Key + regenerar), ítem "Cuentas" en el sidebar, y qué pasa al borrar una Account con Sites. El mockup muestra la API Key por sitio, pero el backend la modela por cuenta: resolverlo cuando se haga Accounts.
- También diferido: vista de snapshots/documentos del mockup y los estados "Crawling"/"Error" (necesitan el módulo de jobs). Por ahora el badge es Activo/Inactivo (`Site.active`).
