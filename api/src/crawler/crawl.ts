import { runExtract, runPageResolver, type Page } from './sandbox.js';

const MAX_PAGES = 200;
const MAX_BODY_BYTES = 5 * 1024 * 1024;
const PAGE_TIMEOUT_MS = 10_000;
const MAX_RUN_MS = 10 * 60_000;

export type CrawlConfig = {
  url: string;
  depth: number;
  extractionScript: string;
  pageResolverScript?: string;
};

export type CrawlResult = {
  pagesVisited: number;
  documents: { url: string; data: Record<string, unknown> }[];
  errors: { url: string; message: string }[];
  // Quedaron páginas sin visitar por el tope de páginas o de tiempo.
  limitReached: boolean;
};

// Recorre el sitio por niveles (BFS): el nivel 1 es la home, el 2 las páginas
// linkeadas desde la home, etc. Así cada página se visita en su nivel más bajo
// y `depth` corta donde corresponde.
export async function crawl(
  site: CrawlConfig,
  onProgress?: (result: CrawlResult) => Promise<unknown>,
): Promise<CrawlResult> {
  const result: CrawlResult = { pagesVisited: 0, documents: [], errors: [], limitReached: false };
  const deadline = Date.now() + MAX_RUN_MS;
  const seen = new Set([normalize(site.url)]);
  let host: string | undefined;
  let level = [...seen];

  for (let depth = 1; depth <= site.depth && level.length > 0; depth++) {
    const nextLevel: string[] = [];

    for (const url of level) {
      if (result.pagesVisited >= MAX_PAGES || Date.now() > deadline) {
        result.limitReached = true;
        return result;
      }
      await onProgress?.(result);

      try {
        const page = await fetchPage(url);
        if (!page) continue;

        // El host sale de la home ya redirigida (ej: example.com → www.example.com).
        const pageHost = new URL(page.url).host;
        host ??= pageHost;
        if (pageHost !== host) continue;
        // Una redirección puede llevar a una página que ya se visitó.
        if (page.url !== url && seen.has(page.url)) continue;
        seen.add(page.url);

        result.pagesVisited++;
        for (const data of await runExtract(site.extractionScript, page)) {
          result.documents.push({ url: page.url, data });
        }

        if (depth === site.depth) continue;
        for (const link of await runPageResolver(site.pageResolverScript, page)) {
          const next = resolveLink(link, page.url);
          if (!next || new URL(next).host !== host || seen.has(next)) continue;
          seen.add(next);
          nextLevel.push(next);
        }
      } catch (error) {
        // Sin home no hay nada que mostrar; cualquier otra página puede fallar.
        if (depth === 1) throw error;
        result.errors.push({ url, message: errorMessage(error) });
      }
    }

    level = nextLevel;
  }

  return result;
}

export function errorMessage(error: unknown) {
  if (!(error instanceof Error)) return String(error);
  // fetch solo dice "fetch failed"; el motivo real viene en `cause`.
  return error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message;
}

// Devuelve null si la URL no es una página HTML (imagen, PDF, etc.).
async function fetchPage(url: string): Promise<Page | null> {
  const response = await fetch(url, {
    headers: { 'user-agent': 'SearchServiceCrawler/1.0', accept: 'text/html' },
    signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`La página respondió ${response.status}`);
  }
  if (!response.headers.get('content-type')?.includes('html')) {
    await response.body?.cancel();
    return null;
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('La página es demasiado grande');
    chunks.push(chunk);
  }
  return { url: normalize(response.url), body: Buffer.concat(chunks).toString('utf8') };
}

function resolveLink(link: string, base: string) {
  const url = URL.parse(link, base);
  return url && /^https?:$/.test(url.protocol) ? normalize(url.href) : null;
}

// `/page#a` y `/page#b` son la misma página.
function normalize(href: string) {
  const url = new URL(href);
  url.hash = '';
  return url.href;
}
