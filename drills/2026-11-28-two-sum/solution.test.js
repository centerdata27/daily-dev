import { test } from 'node:test';
import assert from 'node:assert/strict';
import { twoSum } from './solution.js';

test('finds a basic pair', () => {
  assert.deepEqual(twoSum([2, 7, 11, 15], 9), [0, 1]);
});

test('works when the pair is not at the start', () => {
  assert.deepEqual(twoSum([3, 2, 4], 6), [1, 2]);
});

test('handles duplicate values', () => {
  assert.deepEqual(twoSum([3, 3], 6), [0, 1]);
});

test('handles negative numbers', () => {
  assert.deepEqual(twoSum([-4, 10, 1, 8], 4), [0, 3]);
});

test('returns null when no pair exists', () => {
  assert.equal(twoSum([1, 2, 3], 100), null);
});

test('returns null for an empty array', () => {
  assert.equal(twoSum([], 0), null);
});
