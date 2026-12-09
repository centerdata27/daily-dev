import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstBad, lowerBound, entriesBetween } from './solution.js';

test('finds the first bad build in a range', () => {
  assert.equal(firstBad(100, 200, (build) => build >= 137), 137);
});

test('uses only about log2(n) checks, even for a million builds', () => {
  let checks = 0;
  const answer = firstBad(1, 1_000_000, (n) => {
    checks++;
    return n >= 765_432;
  });
  assert.equal(answer, 765_432);
  assert.ok(checks <= 21, `expected <= 21 checks, got ${checks}`);
});

test('edge cases: first is bad, none are bad, single-item and empty ranges', () => {
  assert.equal(firstBad(1, 10, () => true), 1);
  assert.equal(firstBad(1, 10, () => false), 11); // hi + 1 means "never broke"
  assert.equal(firstBad(5, 5, () => true), 5);
  assert.equal(firstBad(5, 4, () => true), 5); // empty range
});

test('works with negative ranges', () => {
  assert.equal(firstBad(-50, 50, (n) => n >= -7), -7);
});

test('lowerBound finds the insertion point, including duplicates and ends', () => {
  const a = [1, 3, 3, 3, 8, 13];
  assert.equal(lowerBound(a, 3), 1);
  assert.equal(lowerBound(a, 4), 4);
  assert.equal(lowerBound(a, 0), 0);
  assert.equal(lowerBound(a, 99), 6);
  assert.equal(lowerBound([], 5), 0);
});

test('entriesBetween returns the log lines in [start, end)', () => {
  const log = [10, 20, 20, 30, 40, 50].map((t, i) => ({ t, msg: `line${i}` }));
  assert.deepEqual(entriesBetween(log, 20, 40).map((e) => e.msg), ['line1', 'line2', 'line3']);
  assert.deepEqual(entriesBetween(log, 41, 45), []);
  assert.deepEqual(entriesBetween(log, 0, 1000).length, 6);
  assert.deepEqual(entriesBetween(log, 40, 40), []);
  assert.deepEqual(entriesBetween([], 0, 10), []);
});

test('rejects bad arguments', () => {
  assert.throws(() => firstBad(1.5, 10, () => true), TypeError);
  assert.throws(() => firstBad(1, 10, null), TypeError);
});
