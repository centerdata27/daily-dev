import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retryWithBackoff, backoffDelay } from './solution.js';

// Records requested delays instead of actually waiting.
const fakeSleep = () => {
  const waits = [];
  return { waits, sleep: async (ms) => { waits.push(ms); } };
};

test('returns right away when the first call succeeds', async () => {
  const { waits, sleep } = fakeSleep();
  const result = await retryWithBackoff(async () => 'ok', { sleep });
  assert.equal(result, 'ok');
  assert.deepEqual(waits, []);
});

test('retries failures and waits longer each time', async () => {
  const { waits, sleep } = fakeSleep();
  let calls = 0;
  const result = await retryWithBackoff(async () => {
    calls++;
    if (calls < 4) throw new Error('flaky');
    return 'done';
  }, { retries: 3, baseMs: 100, sleep });
  assert.equal(result, 'done');
  assert.equal(calls, 4);
  assert.deepEqual(waits, [100, 200, 400]);
});

test('gives up after the last retry and throws the last error', async () => {
  const { waits, sleep } = fakeSleep();
  let calls = 0;
  await assert.rejects(
    retryWithBackoff(async () => { calls++; throw new Error(`fail ${calls}`); }, { retries: 2, sleep }),
    { message: 'fail 3' },
  );
  assert.equal(calls, 3);
  assert.equal(waits.length, 2);
});

test('does not retry errors that shouldRetry rejects', async () => {
  const { waits, sleep } = fakeSleep();
  let calls = 0;
  const notFound = Object.assign(new Error('not found'), { status: 404 });
  await assert.rejects(
    retryWithBackoff(async () => { calls++; throw notFound; }, {
      sleep,
      shouldRetry: (err) => err.status >= 500,
    }),
    notFound,
  );
  assert.equal(calls, 1);
  assert.deepEqual(waits, []);
});

test('caps the delay at maxMs', () => {
  assert.equal(backoffDelay(1, { baseMs: 500, maxMs: 3000 }), 500);
  assert.equal(backoffDelay(3, { baseMs: 500, maxMs: 3000 }), 2000);
  assert.equal(backoffDelay(10, { baseMs: 500, maxMs: 3000 }), 3000);
});

test('full jitter picks a delay between 0 and the capped value', () => {
  assert.equal(backoffDelay(3, { baseMs: 100, jitter: true, random: () => 0 }), 0);
  assert.equal(backoffDelay(3, { baseMs: 100, jitter: true, random: () => 0.5 }), 200);
  assert.equal(backoffDelay(3, { baseMs: 100, jitter: true, random: () => 0.999 }), 399);
});

test('passes the attempt number to fn', async () => {
  const { sleep } = fakeSleep();
  const seen = [];
  await retryWithBackoff(async (attempt) => {
    seen.push(attempt);
    if (attempt < 3) throw new Error('again');
  }, { sleep });
  assert.deepEqual(seen, [1, 2, 3]);
});

test('rejects bad arguments', async () => {
  await assert.rejects(retryWithBackoff('nope'), TypeError);
  await assert.rejects(retryWithBackoff(async () => {}, { retries: -1 }), RangeError);
});
