import { build } from 'esbuild';
import ivm from 'isolated-vm';
import { fileURLToPath } from 'node:url';

const MEMORY_LIMIT_MB = 128;
const TIMEOUT_MS = 5000;

export type Page = { url: string; body: string };

// Los scripts los escribe el usuario: corren en un isolate de V8 aparte, sin
// `require`, `process`, red ni archivos. Solo reciben y devuelven texto (JSON),
// nunca objetos de nuestro proceso.
const cheerioBundle = bundleCheerio();

// Cheerio decodifica una tabla en base64 al cargarse y V8 solo no trae `atob`.
const ATOB_SHIM = `
  globalThis.atob = input => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let output = '', bits = 0, count = 0;
    for (const char of input.replace(/=+$/, '')) {
      bits = ((bits << 6) | chars.indexOf(char)) & 0xffff;
      count += 6;
      if (count >= 8) output += String.fromCharCode((bits >> (count -= 8)) & 0xff);
    }
    return output;
  };
`;

// Como en el enunciado, dentro de un .each() se puede usar `this.href`.
const HREF_SHIM = `
  Object.defineProperty(
    Object.getPrototypeOf(cheerio.load('<a></a>')('a')[0]),
    'href',
    { get() { return this.attribs.href; } },
  );
`;

export async function runExtract(script: string, page: Page) {
  const result = await run(script, 'extract', page);
  if (!Array.isArray(result) || !result.every(isPlainObject)) {
    throw new Error('extract tiene que devolver un array de objetos');
  }
  return result as Record<string, unknown>[];
}

export async function runPageResolver(script: string | undefined, page: Page) {
  const result = await run(script?.trim() || DEFAULT_PAGE_RESOLVER, 'pageResolver', page);
  if (!Array.isArray(result)) {
    throw new Error('pageResolver tiene que devolver un array de links');
  }
  return result.filter((link): link is string => typeof link === 'string');
}

const DEFAULT_PAGE_RESOLVER = `
  function pageResolver(request, response) {
    const $ = cheerio.load(response.body);
    return $('a[href]').map(function () { return this.href; }).get();
  }
`;

async function run(script: string, functionName: string, page: Page): Promise<unknown> {
  const isolate = new ivm.Isolate({ memoryLimit: MEMORY_LIMIT_MB });
  try {
    const context = await isolate.createContext();
    await context.eval(ATOB_SHIM + (await cheerioBundle) + HREF_SHIM, { timeout: TIMEOUT_MS });
    const json: unknown = await context.evalClosure(
      `${script}\n;return JSON.stringify(${functionName}({ url: $0 }, { body: $1 }));`,
      [page.url, page.body],
      { timeout: TIMEOUT_MS },
    );
    return typeof json === 'string' ? JSON.parse(json) : undefined;
  } finally {
    if (!isolate.isDisposed) isolate.dispose();
  }
}

// El isolate no puede importar módulos: se le pasa Cheerio como un único script.
async function bundleCheerio() {
  const result = await build({
    stdin: {
      contents: `export { load } from 'cheerio';`,
      resolveDir: fileURLToPath(new URL('.', import.meta.url)),
    },
    bundle: true,
    write: false,
    minify: true,
    platform: 'browser',
    format: 'iife',
    globalName: 'cheerio',
  });
  return result.outputFiles[0].text;
}

function isPlainObject(value: unknown) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
