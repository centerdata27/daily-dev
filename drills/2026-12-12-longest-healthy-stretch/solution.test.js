import { test } from 'node:test';
import assert from 'node:assert/strict';
import { longestHealthyStretch } from './solution.js';

const T = true;
const F = false;

test('zero tolerance finds the longest all-passing run', () => {
  assert.deepEqual(longestHealthyStretch([T, T, F, T, T, T, F, T]), { length: 3, start: 3, end: 5 });
});

test('tolerating one failure lets the window bridge a single blip', () => {
  assert.deepEqual(longestHealthyStretch([T, T, F, T, T, T, F, T], 1), { length: 6, start: 0, end: 5 });
});

test('a budget of two bridges both blips and covers everything', () => {
  assert.deepEqual(longestHealthyStretch([T, T, F, T, T, T, F, T], 2), { length: 8, start: 0, end: 7 });
});

test('empty input returns length 0 with -1 indexes', () => {
  assert.deepEqual(longestHealthyStretch([]), { length: 0, start: -1, end: -1 });
  assert.deepEqual(longestHealthyStretch([], 3), { length: 0, start: -1, end: -1 });
});

test('all failures: zero tolerance gives nothing, a budget gives that many checks', () => {
  assert.deepEqual(longestHealthyStretch([F, F, F]), { length: 0, start: -1, end: -1 });
  assert.deepEqual(longestHealthyStretch([F, F, F], 2), { length: 2, start: 0, end: 1 });
});

test('ties keep the earliest stretch', () => {
  assert.deepEqual(longestHealthyStretch([T, T, F, T, T]), { length: 2, start: 0, end: 1 });
});

test('the window shrinks past several passes to drop an old failure', () => {
  // With budget 1: [T F T T T F T T] -> best is indexes 2..7 (one failure at 5).
  assert.deepEqual(longestHealthyStretch([T, F, T, T, T, F, T, T], 1), { length: 6, start: 2, end: 7 });
});

test('rejects bad input', () => {
  assert.throws(() => longestHealthyStretch('TTF'), TypeError);
  assert.throws(() => longestHealthyStretch([T, 1, T]), TypeError);
  assert.throws(() => longestHealthyStretch([T], -1), RangeError);
  assert.throws(() => longestHealthyStretch([T], 1.5), RangeError);
});
