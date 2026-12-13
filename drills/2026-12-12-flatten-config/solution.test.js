import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flattenConfig } from './solution.js';

test('flattens nested objects into dot paths', () => {
  const config = { db: { host: 'db.local', port: 5432 }, debug: false };
  assert.deepEqual(flattenConfig(config), {
    'db.host': 'db.local',
    'db.port': 5432,
    debug: false,
  });
});

test('array items use their index in the path', () => {
  const config = { servers: [{ name: 'web1' }, { name: 'web2', tags: ['prod', 'east'] }] };
  assert.deepEqual(flattenConfig(config), {
    'servers.0.name': 'web1',
    'servers.1.name': 'web2',
    'servers.1.tags.0': 'prod',
    'servers.1.tags.1': 'east',
  });
});

test('custom separator, e.g. for env-var style keys', () => {
  const config = { smtp: { relay: { host: 'mail' } } };
  assert.deepEqual(flattenConfig(config, { separator: '__' }), { smtp__relay__host: 'mail' });
});

test('empty objects/arrays and null are kept as leaves', () => {
  const config = { features: {}, admins: [], proxy: null, timeout: 0 };
  assert.deepEqual(flattenConfig(config), { features: {}, admins: [], proxy: null, timeout: 0 });
});

test('empty root gives an empty result; a root array works too', () => {
  assert.deepEqual(flattenConfig({}), {});
  assert.deepEqual(flattenConfig(['a', { b: 1 }]), { 0: 'a', '1.b': 1 });
});

test('Dates and other class instances are treated as leaves', () => {
  const when = new Date('2026-12-12T00:00:00Z');
  const out = flattenConfig({ backup: { lastRun: when } });
  assert.equal(out['backup.lastRun'], when);
});

test('the same object reused in two places is fine (not circular)', () => {
  const shared = { retries: 3 };
  assert.deepEqual(flattenConfig({ a: shared, b: shared }), { 'a.retries': 3, 'b.retries': 3 });
});

test('circular references throw with the offending path', () => {
  const config = { app: { name: 'x' } };
  config.app.self = config.app;
  assert.throws(() => flattenConfig(config), /circular reference at "app.self"/);
});

test('rejects bad input', () => {
  assert.throws(() => flattenConfig(null), TypeError);
  assert.throws(() => flattenConfig('a=b'), TypeError);
  assert.throws(() => flattenConfig({}, { separator: '' }), TypeError);
});
