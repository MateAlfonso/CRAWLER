import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { crawl } from './crawl.js';
import { runExtract, runPageResolver } from './sandbox.js';

// El sitio de ejemplo del enunciado.
const PAGES: Record<string, string> = {
  '/': '<title>home</title><a href="/page1">1</a><a href="page2#x">2</a><a href="https://example.com/">externo</a>',
  '/page1': '<title>page1</title><a href="/page3">3</a><a href="/">home</a><a href="/rota">rota</a>',
  '/page2': '<title>page2</title><a href="/page4">4</a><a href="mailto:a@b.c">mail</a>',
  '/page3': '<title>page3</title>',
  '/page4': '<title>page4</title>',
};

const EXTRACT = `function extract(request, response) {
  let $ = cheerio.load(response.body);
  return [{ name: $('title').text(), url: request.url }];
}`;

describe('crawl', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    server = createServer((req, res) => {
      const body = PAGES[req.url?.split('?')[0] ?? ''];
      res.writeHead(body ? 200 : 404, { 'content-type': 'text/html' }).end(body);
    });
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  });
  afterAll(() => server.close());

  const names = (result: Awaited<ReturnType<typeof crawl>>) => result.documents.map(d => d.data.name);

  it.each([
    [1, ['home']],
    [2, ['home', 'page1', 'page2']],
    [3, ['home', 'page1', 'page2', 'page3', 'page4']],
    [9, ['home', 'page1', 'page2', 'page3', 'page4']],
  ])('con profundidad %i visita %j', async (depth, expected) => {
    expect(names(await crawl({ url, depth, extractionScript: EXTRACT }))).toEqual(expected);
  });

  it('sigue si falla una página que no es la home', async () => {
    const { errors } = await crawl({ url, depth: 3, extractionScript: EXTRACT });
    expect(errors).toEqual([{ url: `${url}rota`, message: 'La página respondió 404' }]);
  });

  it('corta en el tope de páginas y lo informa', async () => {
    const pageResolverScript = `function pageResolver() {
      return Array.from({ length: 300 }, (_, i) => '/page1?n=' + i);
    }`;
    const progress: number[] = [];
    const result = await crawl(
      { url, depth: 2, extractionScript: EXTRACT, pageResolverScript },
      async ({ pagesVisited }) => progress.push(pagesVisited),
    );
    expect(result).toMatchObject({ pagesVisited: 200, limitReached: true });
    expect(progress).toEqual(Array.from({ length: 200 }, (_, i) => i));
  }, 60_000);

  it('falla si no se puede leer la home', async () => {
    await expect(crawl({ url: `${url}rota`, depth: 1, extractionScript: EXTRACT })).rejects.toThrow('404');
  });

  it('usa el page resolver del sitio, con this.href como en el enunciado', async () => {
    const pageResolverScript = `function pageResolver(request, response) {
      let $ = cheerio.load(response.body);
      var links = [];
      $("a").each(function () { if (this.href.includes('1')) links.push(this.href); });
      return links;
    }`;
    const result = await crawl({ url, depth: 2, extractionScript: EXTRACT, pageResolverScript });
    expect(names(result)).toEqual(['home', 'page1']);
  });
});

describe('sandbox', () => {
  const page = { url: 'http://a.test/', body: '<a href="/x">x</a>' };

  it('no expone Node', async () => {
    const script = `function extract() {
      return [{ types: [typeof process, typeof require, typeof fetch,
        cheerio.load.constructor('return typeof process')()] }];
    }`;
    await expect(runExtract(script, page)).resolves.toEqual([{ types: Array(4).fill('undefined') }]);
  });

  it('corta un loop infinito', async () => {
    await expect(runExtract('function extract() { while (true); }', page)).rejects.toThrow('timed out');
  }, 10_000);

  it('corta si se pasa de memoria', async () => {
    const script = `function extract() { const a = []; while (true) a.push(new Array(1e5).fill(1.5)); }`;
    await expect(runExtract(script, page)).rejects.toThrow();
  }, 10_000);

  it('rechaza una salida con otro formato', async () => {
    await expect(runExtract('function extract() { return "x"; }', page)).rejects.toThrow('array');
    await expect(runExtract('function otra() {}', page)).rejects.toThrow('extract is not defined');
  });

  it('decodifica las entidades HTML', async () => {
    const script = `function extract(request, response) {
      return [{ text: cheerio.load(response.body)('p').text() }];
    }`;
    const body = '<p>Educaci&oacute;n &amp; &ntilde;and&uacute; &euro; &rarr;</p>';
    await expect(runExtract(script, { ...page, body })).resolves.toEqual([
      { text: 'Educación & ñandú € →' },
    ]);
  });

  it('por defecto devuelve todos los <a href>', async () => {
    await expect(runPageResolver('', page)).resolves.toEqual(['/x']);
  });
});
