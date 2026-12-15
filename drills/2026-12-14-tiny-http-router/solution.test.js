import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRouter } from './solution.js';

const ok = () => ({ body: 'ok' });

test('matches static and :param routes, ignoring the query string and trailing slash', () => {
  const r = createRouter().get('/health', ok).get('/users/:id/tickets/:ticket', ok);
  assert.equal(r.match('GET', '/health/').status, 200);
  const m = r.match('get', '/users/42/tickets/T-7?sort=desc&limit=5');
  assert.equal(m.status, 200);
  assert.deepEqual(m.params, { id: '42', ticket: 'T-7' });
  assert.equal(m.query.get('limit'), '5');
});

test('unknown path is 404; known path with the wrong method is 405 with Allow', () => {
  const r = createRouter().get('/users/:id', ok).add('DELETE', '/users/:id', ok);
  assert.equal(r.match('GET', '/nope').status, 404);
  assert.equal(r.match('GET', '/users').status, 404); // too few segments
  assert.equal(r.match('GET', '/users/1/extra').status, 404); // too many segments
  assert.deepEqual(r.match('PUT', '/users/1'), { status: 405, allow: ['DELETE', 'GET'] });
});

test('a trailing * captures the rest of the path', () => {
  const r = createRouter().get('/files/*', ok);
  assert.deepEqual(r.match('GET', '/files/logs/2026/app.log').params, { rest: 'logs/2026/app.log' });
  assert.deepEqual(r.match('GET', '/files').params, { rest: '' });
});

test('params are percent-decoded, and bad encoding is a 400 instead of a crash', () => {
  const r = createRouter().get('/hosts/:name', ok);
  assert.deepEqual(r.match('GET', '/hosts/web%2001').params, { name: 'web 01' });
  assert.equal(r.match('GET', '/hosts/%E0%A4%A').status, 400);
});

test('first registered route wins when two patterns match', () => {
  const me = () => ({ body: 'me' });
  const r = createRouter().get('/users/me', me).get('/users/:id', ok);
  assert.equal(r.match('GET', '/users/me').handler, me);
});

test('rejects a non-function handler', () => {
  assert.throws(() => createRouter().get('/x', 'not a function'), TypeError);
});

test('works end-to-end with http.createServer, including 404/405/500', async () => {
  const r = createRouter()
    .get('/users/:id', ({ params }) => ({ body: { id: params.id } }))
    .post('/users', async () => ({ status: 201, body: { created: true } }))
    .get('/boom', () => { throw new Error('handler bug'); });
  const server = http.createServer(r.handle);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    let res = await fetch(`${base}/users/7`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { id: '7' });

    res = await fetch(`${base}/users`, { method: 'POST' });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { created: true });

    res = await fetch(`${base}/users/7`, { method: 'DELETE' });
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET');
    await res.text();

    res = await fetch(`${base}/missing`);
    assert.equal(res.status, 404);
    await res.text();

    res = await fetch(`${base}/boom`);
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: 'Internal Server Error' });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
