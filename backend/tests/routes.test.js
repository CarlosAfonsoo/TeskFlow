/**
 * Testes do sistema de rotas (páginas, estáticos, API e 404).
 * Executar: npm test
 *
 * Sobe o app numa porta livre (0) e faz requisições reais com fetch.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import app from '../src/app.js';
import { PAGES } from '../src/routes/pages.routes.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const get = (url, opts) => fetch(baseUrl + url, { redirect: 'manual', ...opts });

test('todo arquivo mapeado em PAGES existe no frontend', () => {
  for (const page of PAGES) {
    assert.ok(fs.existsSync(path.join(env.frontendDir, page.file)), `${page.path} → ${page.file} não existe`);
  }
});

test('cada rota de página responde 200 com o HTML correto', async () => {
  for (const page of PAGES) {
    const res = await get(page.path);
    assert.equal(res.status, 200, page.path);
    assert.match(res.headers.get('content-type'), /text\/html/, page.path);
    const expected = fs.readFileSync(path.join(env.frontendDir, page.file), 'utf8');
    assert.equal(await res.text(), expected, page.path);
  }
});

test('/ e /login entregam a tela de login', async () => {
  for (const url of ['/', '/login']) {
    const html = await (await get(url)).text();
    assert.match(html, /<title>TaskFlow — Login<\/title>/, url);
  }
});

test('todos os links internos do HTML apontam para rotas existentes', async () => {
  const routes = new Set(PAGES.map((p) => p.path));
  const files = [...new Set(PAGES.map((p) => p.file))];
  for (const file of files) {
    const html = fs.readFileSync(path.join(env.frontendDir, file), 'utf8');
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      if (href.startsWith('/css/') || href.startsWith('/js/')) continue;
      assert.ok(routes.has(href), `${file}: link para rota inexistente ${href}`);
    }
  }
});

test('todos os CSS e JS referenciados no HTML são servidos', async () => {
  const files = [...new Set(PAGES.map((p) => p.file))];
  for (const file of files) {
    const html = fs.readFileSync(path.join(env.frontendDir, file), 'utf8');
    for (const [, asset] of html.matchAll(/(?:href|src)="(\/(?:css|js)\/[^"]+)"/g)) {
      const res = await get(asset);
      assert.equal(res.status, 200, `${file}: ${asset}`);
    }
  }
});

test('endereços antigos de arquivo redirecionam para a rota oficial', async () => {
  const cases = { '/index.html': '/', '/html/DashBoard.html': '/dashboard', '/html/Perfil.html': '/profile' };
  for (const [from, to] of Object.entries(cases)) {
    const res = await get(from);
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get('location'), to, from);
  }
});

test('arquivos internos do frontend não ficam públicos', async () => {
  for (const url of ['/README.md', '/html/', '/css/../README.md']) {
    assert.equal((await get(url)).status, 404, url);
  }
});

test('/health responde ok', async () => {
  const res = await get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('API inexistente responde 404 em JSON', async () => {
  const res = await get('/api/v1/tasks');
  assert.equal(res.status, 404);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await res.json(), { error: 'Recurso não encontrado' });
});

test('JSON inválido na API responde 400 em JSON, sem detalhes internos', async () => {
  const res = await get('/api/v1/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalido',
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.error);
  assert.doesNotMatch(JSON.stringify(body), /at .*\.js/);
});

test('página inexistente responde 404 em HTML', async () => {
  const res = await get('/nao-existe');
  assert.equal(res.status, 404);
  assert.match(res.headers.get('content-type'), /text\/html/);
});

test('cabeçalho X-Powered-By não é enviado', async () => {
  const res = await get('/health');
  assert.equal(res.headers.get('x-powered-by'), null);
});
