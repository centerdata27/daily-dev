import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startupOrder } from './solution.js';

test('typical web stack starts in dependency waves', () => {
  const result = startupOrder({
    web: ['api'],
    api: ['db', 'cache'],
    worker: ['db', 'queue'],
    db: [],
    cache: [],
    queue: [],
  });
  assert.deepEqual(result, {
    ok: true,
    waves: [['cache', 'db', 'queue'], ['api', 'worker'], ['web']],
    order: ['cache', 'db', 'queue', 'api', 'worker', 'web'],
  });
});

test('every service starts after all of its dependencies', () => {
  const deps = { e: ['d', 'b'], d: ['c'], c: ['a'], b: ['a'], a: [] };
  const { ok, order } = startupOrder(deps);
  assert.equal(ok, true);
  for (const [service, list] of Object.entries(deps)) {
    for (const dep of list) assert.ok(order.indexOf(dep) < order.indexOf(service), `${dep} before ${service}`);
  }
});

test('empty input gives an empty plan', () => {
  assert.deepEqual(startupOrder({}), { ok: true, waves: [], order: [] });
});

test('dependencies that are not listed as keys still get started', () => {
  assert.deepEqual(startupOrder({ app: ['dns', 'ntp'] }), {
    ok: true,
    waves: [['dns', 'ntp'], ['app']],
    order: ['dns', 'ntp', 'app'],
  });
});

test('duplicate dependency entries are counted once', () => {
  assert.deepEqual(startupOrder({ app: ['db', 'db'], db: [] }).order, ['db', 'app']);
});

test('a cycle is reported with the loop and everything stuck behind it', () => {
  const result = startupOrder({
    auth: ['users'],
    users: ['billing'],
    billing: ['auth'],
    web: ['auth'],
    db: [],
  });
  assert.deepEqual(result, {
    ok: false,
    cycle: ['auth', 'users', 'billing', 'auth'],
    blocked: ['auth', 'billing', 'users', 'web'],
  });
});

test('a service that depends on itself is a cycle of one', () => {
  assert.deepEqual(startupOrder({ loop: ['loop'] }), {
    ok: false,
    cycle: ['loop', 'loop'],
    blocked: ['loop'],
  });
});

test('cycle walk starts from a blocked service that is only downstream of the loop', () => {
  const result = startupOrder({ alpha: ['x'], x: ['y'], y: ['x'] });
  assert.deepEqual(result.cycle, ['x', 'y', 'x']);
  assert.deepEqual(result.blocked, ['alpha', 'x', 'y']);
});
