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

## Estado del proyecto (2026-12-21)

Funcionalidad completa. Arquitectura, decisiones, limitaciones y deploy: ver `README.md`.

- `api/`: un proyecto NestJS + Mongoose con tres puntos de entrada: `src/main.ts` (api), `src/crawler/main.ts` y `src/search/main.ts`. `isolated-vm` necesita `node --no-node-snapshot`.
- `web/`: Next.js 16, puerto 3001. Habla con la API por `/api` (rewrite en `next.config.ts`). Tipos generados: si cambia un DTO, levantar la API y correr `npm run api:generate` (no editar `lib/api/schema.d.ts` a mano).
- El API Key es por cuenta. `Site.url` es única por cuenta.
- Para esta entrega Mateo pidió explícitamente que Claude implementara lo que faltaba, lo más simple posible y explicando las decisiones para poder defenderlas.
