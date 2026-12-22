import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LRUCache } from './solution.js';

test('evicts the least recently used key when full', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1).set('b', 2).set('c', 3);
  assert.equal(cache.has('a'), false);
  assert.deepEqual(cache.keys(), ['c', 'b']);
  assert.equal(cache.size, 2);
});

test('get refreshes a key so it survives the next eviction', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1).set('b', 2);
  assert.equal(cache.get('a'), 1);
  cache.set('c', 3);
  assert.equal(cache.has('b'), false);
  assert.deepEqual(cache.keys(), ['c', 'a']);
});

test('updating an existing key changes its value without evicting', () => {
  const evicted = [];
  const cache = new LRUCache(2, { onEvict: (k) => evicted.push(k) });
  cache.set('a', 1).set('b', 2).set('a', 10);
  assert.equal(cache.size, 2);
  assert.deepEqual(evicted, []);
  assert.equal(cache.get('a'), 10);
  cache.set('c', 3);
  assert.deepEqual(evicted, ['b']);
});

test('has() does not refresh recency', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1).set('b', 2);
  assert.equal(cache.has('a'), true);
  cache.set('c', 3);
  assert.equal(cache.has('a'), false);
});

test('onEvict receives the evicted key and value', () => {
  const calls = [];
  const cache = new LRUCache(1, { onEvict: (k, v) => calls.push([k, v]) });
  cache.set('x', 'old').set('y', 'new');
  assert.deepEqual(calls, [['x', 'old']]);
});

test('missing keys, falsy values and delete', () => {
  const cache = new LRUCache(3);
  assert.equal(cache.get('nope'), undefined);
  cache.set('zero', 0).set('empty', '');
  assert.equal(cache.get('zero'), 0);
  assert.equal(cache.get('empty'), '');
  assert.equal(cache.delete('zero'), true);
  assert.equal(cache.delete('zero'), false);
  assert.equal(cache.size, 1);
});

test('rejects bad capacity and bad onEvict', () => {
  assert.throws(() => new LRUCache(0), RangeError);
  assert.throws(() => new LRUCache(1.5), RangeError);
  assert.throws(() => new LRUCache('3'), RangeError);
  assert.throws(() => new LRUCache(2, { onEvict: 'log' }), TypeError);
});
