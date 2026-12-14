import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './solution.js';

const schema = {
  type: 'object',
  required: ['env', 'servers'],
  additional: false,
  properties: {
    env: { type: 'string', enum: ['dev', 'staging', 'prod'] },
    debug: { type: 'boolean' },
    servers: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['host', 'port'],
        properties: {
          host: { type: 'string', minLength: 1, pattern: /^[a-z0-9.-]+$/ },
          port: { type: 'number', integer: true, min: 1, max: 65535 },
        },
      },
    },
  },
};

test('a valid config has no errors', () => {
  const config = { env: 'prod', debug: false, servers: [{ host: 'db01.local', port: 5432 }] };
  assert.deepEqual(validate(config, schema), []);
});

test('reports every problem with its path, not just the first', () => {
  const config = { env: 'qa', servers: [{ host: 'web01', port: 80 }, { host: 'Bad Host!', port: 70000 }] };
  assert.deepEqual(validate(config, schema), [
    { path: '$.env', message: 'must be one of: dev, staging, prod' },
    { path: '$.servers[1].host', message: 'must match /^[a-z0-9.-]+$/' },
    { path: '$.servers[1].port', message: 'must be <= 65535' },
  ]);
});

test('missing required keys and unknown keys are flagged', () => {
  assert.deepEqual(validate({ env: 'dev', verbose: true }, schema), [
    { path: '$.servers', message: 'is required' },
    { path: '$.verbose', message: 'is not allowed' },
  ]);
});

test('a type mismatch stops descent into that branch only', () => {
  const errors = validate({ env: 'dev', debug: 'yes', servers: 'db01:5432' }, schema);
  assert.deepEqual(errors, [
    { path: '$.debug', message: 'expected boolean, got string' },
    { path: '$.servers', message: 'expected array, got string' },
  ]);
});

test('null and arrays are not treated as objects', () => {
  assert.deepEqual(validate(null, schema), [{ path: '$', message: 'expected object, got null' }]);
  assert.deepEqual(validate([], schema), [{ path: '$', message: 'expected object, got array' }]);
});

test('number edge cases: non-integer, NaN, below min', () => {
  const port = { type: 'number', integer: true, min: 1 };
  assert.deepEqual(validate(8080.5, port), [{ path: '$', message: 'must be an integer' }]);
  assert.deepEqual(validate(0, port), [{ path: '$', message: 'must be >= 1' }]);
  assert.equal(validate(NaN, port)[0].message, 'must be a finite number');
});

test('array size limits and empty arrays', () => {
  assert.deepEqual(validate({ env: 'dev', servers: [] }, schema), [
    { path: '$.servers', message: 'needs at least 1 items' },
  ]);
  assert.deepEqual(validate([1, 2, 3], { type: 'array', maxItems: 2 }), [
    { path: '$', message: 'allows at most 2 items' },
  ]);
});

test('throws on a missing or invalid schema', () => {
  assert.throws(() => validate({}, null), TypeError);
  assert.throws(() => validate({}, 'object'), TypeError);
});
