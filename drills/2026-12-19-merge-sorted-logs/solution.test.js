import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeSorted } from './solution.js';

test('merges server logs into one timeline by ISO timestamp', () => {
  const web = [
    { at: '2026-12-19T09:00:01Z', msg: 'web: request' },
    { at: '2026-12-19T09:00:05Z', msg: 'web: 502' },
  ];
  const db = [
    { at: '2026-12-19T09:00:03Z', msg: 'db: connection lost' },
    { at: '2026-12-19T09:00:09Z', msg: 'db: recovered' },
  ];
  const timeline = [...mergeSorted([web, db], (entry) => entry.at)];
  assert.deepEqual(timeline.map((e) => e.msg), ['web: request', 'db: connection lost', 'web: 502', 'db: recovered']);
});

test('handles no sources, empty sources and a single source', () => {
  assert.deepEqual([...mergeSorted([])], []);
  assert.deepEqual([...mergeSorted([[], []])], []);
  assert.deepEqual([...mergeSorted([[], [1, 2], []])], [1, 2]);
});

test('entries with equal keys keep source order', () => {
  const entry = (t, from) => ({ t, from });
  const merged = mergeSorted(
    [[entry(1, 'a1'), entry(1, 'a2')], [entry(1, 'b1')], [entry(0, 'c0'), entry(1, 'c1')]],
    (e) => e.t,
  );
  assert.deepEqual([...merged].map((e) => e.from), ['c0', 'a1', 'a2', 'b1', 'c1']);
});

test('matches a plain sort for many sources of uneven length', () => {
  const sources = Array.from({ length: 13 }, (_, s) =>
    Array.from({ length: (s * 7) % 20 }, (_, i) => (s * 31 + i * 17) % 101).sort((a, b) => a - b),
  );
  assert.deepEqual([...mergeSorted(sources)], sources.flat().sort((a, b) => a - b));
});

test('is lazy: reads only what it needs, even from endless sources', () => {
  let reads = 0;
  function* every(step) {
    for (let t = step; ; t += step) {
      reads++;
      yield t;
    }
  }
  const merged = mergeSorted([every(2), every(5)]);
  const firstFive = Array.from({ length: 5 }, () => merged.next().value);
  assert.deepEqual(firstFive, [2, 4, 5, 6, 8]);
  assert.equal(reads, 6); // one per source to start, then one per step after the first
});

test('closes every open source when the caller stops early', () => {
  const closed = [];
  function* source(name, values) {
    try {
      yield* values;
    } finally {
      closed.push(name);
    }
  }
  for (const value of mergeSorted([source('a', [1, 4]), source('b', [2, 5])])) {
    if (value === 2) break;
  }
  assert.deepEqual(closed.sort(), ['a', 'b']);
});

test('reports an unsorted source instead of giving a wrong timeline', () => {
  assert.throws(() => [...mergeSorted([[1, 2], [3, 9, 4]])], {
    name: 'RangeError',
    message: 'source 1 is not sorted: 4 came after 9',
  });
});
