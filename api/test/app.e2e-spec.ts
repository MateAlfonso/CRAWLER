import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import mongoose from 'mongoose';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import request from 'supertest';

// Recorrido completo: registrar un sitio → crawlearlo → ver la foto → buscar.
// Necesita un Mongo: por defecto, el de `docker compose up mongo`.
process.env.MONGODB_URI = process.env.E2E_MONGODB_URI ?? 'mongodb://localhost:27017/search-service-e2e';
process.env.AUTH0_DOMAIN = 'tenant.example.com';
process.env.AUTH0_AUDIENCE = 'https://api.example.com';

const { AppModule } = await import('../src/app.module.js');
const { AccountsService } = await import('../src/accounts/accounts.service.js');
const { JWKS } = await import('../src/auth/auth.service.js');
const { MongoExceptionFilter } = await import('../src/common/mongo-exception.filter.js');
const { CrawlerModule } = await import('../src/crawler/crawler.module.js');
const { CrawlerService } = await import('../src/crawler/crawler.service.js');
const { SearchModule } = await import('../src/search/search.module.js');

const EXTRACT = `function extract(request, response) {
  const $ = cheerio.load(response.body);
  return [{ name: $('title').text(), url: request.url, language: 'es-AR', description: $('p').text() }];
}`;

describe('Search Service (e2e)', () => {
  let site: Server;
  let siteUrl: string;
  let api: INestApplication;
  let search: INestApplication;
  let crawlerApp: INestApplication;
  let tokens: string[];
  let siteId: string;
  let apiKey: string;

  beforeAll(async () => {
    const connection = await mongoose.createConnection(process.env.MONGODB_URI as string).asPromise();
    await connection.dropDatabase();
    await connection.close();

    site = createServer((req, res) => {
      res.setHeader('content-type', 'text/html');
      res.end(
        req.url === '/'
          ? '<title>Inicio</title><p>Hola mundo</p><a href="/cursos">Cursos</a>'
          : '<title>Cursos</title><p>Educación a distancia</p>',
      );
    });
    await new Promise<void>(resolve => site.listen(0, '127.0.0.1', resolve));
    siteUrl = `http://127.0.0.1:${(site.address() as AddressInfo).port}/`;

    const { publicKey, privateKey } = await generateKeyPair('RS256');
    const jwks = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });
    const apiModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(JWKS)
      .useValue(jwks)
      .compile();
    api = apiModule.createNestApplication();
    // Igual que en main.ts.
    api.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    api.useGlobalFilters(new MongoExceptionFilter(api.get(HttpAdapterHost).httpAdapter));
    await api.init();
    search = await (await Test.createTestingModule({ imports: [SearchModule] }).compile())
      .createNestApplication()
      .init();
    crawlerApp = await (await Test.createTestingModule({ imports: [CrawlerModule] }).compile())
      .createNestApplication()
      .init();

    tokens = await Promise.all(
      ['auth0|1', 'auth0|2'].map(async (sub, i) => {
        await api.get(AccountsService).createFromAuth0(sub, { name: sub, email: `${i}@example.com` });
        return new SignJWT()
          .setProtectedHeader({ alg: 'RS256' })
          .setSubject(sub)
          .setIssuer('https://tenant.example.com/')
          .setAudience('https://api.example.com')
          .setExpirationTime('1h')
          .sign(privateKey);
      }),
    );
  });

  afterAll(async () => {
    await Promise.all([api?.close(), search?.close(), crawlerApp?.close()]);
    site?.close();
  });

  const as = (user: number, method: 'get' | 'post' | 'patch' | 'delete', path: string) =>
    request(api.getHttpServer())[method](path).set('authorization', `Bearer ${tokens[user]}`);
  const searchFor = (q: string, key = apiKey) =>
    request(search.getHttpServer()).get(`/search?q=${q}`).set('authorization', key);
  const runCrawler = () => crawlerApp.get(CrawlerService).runDueSites();

  it('registra el sitio, y otra cuenta puede registrar la misma URL', async () => {
    const body = { name: 'Demo', url: siteUrl, depth: 2, frequency: 24, active: true, extractionScript: EXTRACT };
    const created = await as(0, 'post', '/sites').send(body).expect(201);
    siteId = created.body._id;
    await as(0, 'post', '/sites').send(body).expect(409);
    await as(1, 'post', '/sites').send({ ...body, active: false }).expect(201);
  });

  it('el crawler genera la foto y no repite la visita antes de tiempo', async () => {
    await runCrawler();
    await runCrawler();
    const { body } = await as(0, 'get', `/sites/${siteId}/snapshots`).expect(200);
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ status: 'done', pagesVisited: 2, documentCount: 2 });

    const documents = await as(0, 'get', `/snapshots/${body[0]._id}/documents`).expect(200);
    expect(documents.body.map((d: { data: { name: string } }) => d.data.name)).toEqual(['Inicio', 'Cursos']);
    // Otra cuenta no ve nada de este sitio.
    expect((await as(1, 'get', `/sites/${siteId}/snapshots`)).body).toEqual([]);
    expect((await as(1, 'get', `/snapshots/${body[0]._id}/documents`)).body).toEqual([]);
  });

  it('busca con el API Key', async () => {
    apiKey = (await as(0, 'get', '/accounts/me').expect(200)).body.apiKey;
    const { body } = await searchFor('educacion+distancia').expect(200);
    expect(body).toEqual([
      { name: 'Cursos', url: `${siteUrl}cursos`, language: 'es-AR', description: 'Educación a distancia' },
    ]);
    expect((await searchFor('distancia+mundo').expect(200)).body).toEqual([]);
    await searchFor('mundo', 'otra-key').expect(401);
    await searchFor('').expect(400);
    const otherKey = (await as(1, 'get', '/accounts/me')).body.apiKey;
    expect((await searchFor('mundo', otherKey).expect(200)).body).toEqual([]);
  });

  it('regenerar el API Key invalida la anterior', async () => {
    const { body } = await as(0, 'post', '/accounts/me/regenerate-api-key').expect(201);
    await searchFor('mundo').expect(401);
    apiKey = body.apiKey;
    await searchFor('mundo').expect(200);
  });

  it('"crawlear ahora" suma una foto y la búsqueda no repite resultados', async () => {
    await as(0, 'post', `/sites/${siteId}/run`).expect(201);
    await runCrawler();
    expect((await as(0, 'get', `/sites/${siteId}/snapshots`)).body).toHaveLength(2);
    expect((await searchFor('mundo')).body).toHaveLength(1);
  });

  it('si una corrida falla, la búsqueda sigue con la foto anterior', async () => {
    const updated = await as(0, 'patch', `/sites/${siteId}`)
      .send({ extractionScript: 'function extract() { throw new Error("roto"); }' })
      .expect(200);
    expect(updated.body.name).toBe('Demo');
    await runCrawler();
    const { body } = await as(0, 'get', `/sites/${siteId}/snapshots`);
    expect(body[0]).toMatchObject({ status: 'failed', error: 'roto' });
    expect((await searchFor('mundo')).body).toHaveLength(1);
  });

  it('borrar el sitio borra lo que se extrajo', async () => {
    await as(0, 'delete', `/sites/${siteId}`).expect(200);
    expect((await as(0, 'get', `/sites/${siteId}/snapshots`)).body).toEqual([]);
    expect((await searchFor('mundo')).body).toEqual([]);
  });
});
