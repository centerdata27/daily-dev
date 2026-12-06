import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoizeTTL } from './solution.js';

function fakeClock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms) => { t += ms; } };
}

test('repeat calls with the same arguments hit the cache', () => {
  let calls = 0;
  const square = memoizeTTL((n) => { calls += 1; return n * n; }, { ttlMs: 1000 });
  assert.equal(square(4), 16);
  assert.equal(square(4), 16);
  assert.equal(square(5), 25);
  assert.equal(calls, 2);
  assert.equal(square.size, 2);
});

test('entries expire exactly at the TTL boundary', () => {
  const clock = fakeClock();
  let calls = 0;
  const lookup = memoizeTTL(() => ++calls, { ttlMs: 100, now: clock.now });
  assert.equal(lookup('a'), 1);
  clock.advance(99);
  assert.equal(lookup('a'), 1);
  clock.advance(1);
  assert.equal(lookup('a'), 2);
});

test('concurrent async calls share one in-flight promise', async () => {
  let calls = 0;
  const fetchUser = memoizeTTL(async (id) => { calls += 1; return { id }; }, { ttlMs: 1000 });
  const [a, b] = await Promise.all([fetchUser(7), fetchUser(7)]);
  assert.equal(calls, 1);
  assert.equal(a, b);
});

test('a rejected promise is evicted so the next call retries', async () => {
  let calls = 0;
  const flaky = memoizeTTL(async () => {
    calls += 1;
    if (calls === 1) throw new Error('timeout');
    return 'ok';
  }, { ttlMs: 1000 });
  await assert.rejects(flaky('host'), /timeout/);
  assert.equal(flaky.size, 0);
  assert.equal(await flaky('host'), 'ok');
  assert.equal(calls, 2);
});

test('custom key function controls what counts as the same call', () => {
  let calls = 0;
  const byHost = memoizeTTL((req) => { calls += 1; return req.host; }, {
    ttlMs: 1000,
    key: (req) => req.host.toLowerCase(),
  });
  byHost({ host: 'API.local', path: '/a' });
  byHost({ host: 'api.local', path: '/b' });
  assert.equal(calls, 1);
});

test('falsy results like 0 and undefined are cached too', () => {
  let calls = 0;
  const f = memoizeTTL((x) => { calls += 1; return x ? undefined : 0; }, { ttlMs: 1000 });
  f(true); f(true); f(false); f(false);
  assert.equal(calls, 2);
});

test('prune removes only expired entries and clear empties the cache', () => {
  const clock = fakeClock();
  const id = memoizeTTL((x) => x, { ttlMs: 50, now: clock.now });
  id(1);
  clock.advance(30);
  id(2);
  clock.advance(25);
  assert.equal(id.prune(), 1);
  assert.equal(id.size, 1);
  id.clear();
  assert.equal(id.size, 0);
});

test('rejects a missing or non-positive ttl', () => {
  assert.throws(() => memoizeTTL((x) => x, { ttlMs: 0 }), RangeError);
  assert.throws(() => memoizeTTL((x) => x, {}), RangeError);
});
