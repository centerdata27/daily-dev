import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from './solution.js';

test('allows requests up to the limit', () => {
  const allow = createRateLimiter({ limit: 3, windowMs: 1000 });
  assert.deepEqual(allow('a', 0), { allowed: true, remaining: 2 });
  assert.deepEqual(allow('a', 10), { allowed: true, remaining: 1 });
  assert.deepEqual(allow('a', 20), { allowed: true, remaining: 0 });
});

test('blocks the request over the limit and says when to retry', () => {
  const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
  allow('a', 0);
  allow('a', 100);
  assert.deepEqual(allow('a', 300), { allowed: false, retryAfterMs: 700 });
});

test('allows again once old requests slide out of the window', () => {
  const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
  allow('a', 0);
  allow('a', 500);
  assert.equal(allow('a', 999).allowed, false);
  assert.equal(allow('a', 1000).allowed, true); // the request at t=0 has expired
});

test('tracks each client separately', () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
  assert.equal(allow('alice', 0).allowed, true);
  assert.equal(allow('bob', 0).allowed, true);
  assert.equal(allow('alice', 1).allowed, false);
});

test('blocked requests do not use up quota', () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
  allow('a', 0);
  allow('a', 500); // blocked
  assert.equal(allow('a', 1000).allowed, true);
});

test('rejects bad settings', () => {
  assert.throws(() => createRateLimiter({ limit: 0, windowMs: 1000 }), RangeError);
  assert.throws(() => createRateLimiter({ limit: 2, windowMs: 0 }), RangeError);
});
