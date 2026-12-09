import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapWithLimit, mapSettledWithLimit } from './solution.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('keeps results in input order even when calls finish out of order', async () => {
  const delays = [30, 5, 20, 1, 10];
  const out = await mapWithLimit(delays, 3, async (ms, i) => {
    await sleep(ms);
    return `job${i}`;
  });
  assert.deepEqual(out, ['job0', 'job1', 'job2', 'job3', 'job4']);
});

test('never runs more than `limit` workers at the same time', async () => {
  let active = 0;
  let peak = 0;
  await mapWithLimit(Array.from({ length: 12 }, (_, i) => i), 4, async () => {
    active++;
    peak = Math.max(peak, active);
    await sleep(5);
    active--;
  });
  assert.equal(peak, 4);
  assert.equal(active, 0);
});

test('limit of 1 runs strictly one after another', async () => {
  const log = [];
  await mapWithLimit(['a', 'b', 'c'], 1, async (x) => {
    log.push(`start ${x}`);
    await sleep(2);
    log.push(`end ${x}`);
  });
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b', 'start c', 'end c']);
});

test('empty input resolves to an empty array without calling the worker', async () => {
  let calls = 0;
  assert.deepEqual(await mapWithLimit([], 5, () => calls++), []);
  assert.equal(calls, 0);
});

test('works with a limit larger than the list and with sync workers / any iterable', async () => {
  assert.deepEqual(await mapWithLimit(new Set([1, 2, 3]), 100, (n) => n * 2), [2, 4, 6]);
});

test('rejects with the first error and stops starting new items', async () => {
  const started = [];
  await assert.rejects(
    mapWithLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
      started.push(n);
      await sleep(5);
      if (n === 2) throw new Error('host 2 unreachable');
      return n;
    }),
    { message: 'host 2 unreachable' },
  );
  assert.ok(started.length < 6, `expected early stop, started ${started}`);
});

test('rejects bad arguments', async () => {
  await assert.rejects(mapWithLimit([1], 0, async () => {}), RangeError);
  await assert.rejects(mapWithLimit([1], 1.5, async () => {}), RangeError);
  await assert.rejects(mapWithLimit([1], 2, 'nope'), TypeError);
});

test('mapSettledWithLimit reports every outcome instead of failing fast', async () => {
  const out = await mapSettledWithLimit(['ok-1', 'bad', 'ok-2'], 2, async (host) => {
    await sleep(1);
    if (host === 'bad') throw new Error('timeout');
    return `${host} up`;
  });
  assert.deepEqual(out[0], { status: 'fulfilled', value: 'ok-1 up' });
  assert.equal(out[1].status, 'rejected');
  assert.equal(out[1].reason.message, 'timeout');
  assert.deepEqual(out[2], { status: 'fulfilled', value: 'ok-2 up' });
});
