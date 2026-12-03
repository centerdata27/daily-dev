import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triage, formatLeft } from './solution.js';

const now = '2026-12-03T17:00:00Z';

test('breached tickets come first, most overdue on top', () => {
  const result = triage(
    [
      { id: 'printer', priority: 'P3', openedAt: '2026-12-03T09:00:00Z' }, // 16h left
      { id: 'wifi-lobby', priority: 'P1', openedAt: '2026-12-03T15:30:00Z' }, // 30m overdue
      { id: 'pos-bar', priority: 'P2', openedAt: '2026-12-03T11:00:00Z' }, // 2h overdue
      { id: 'tv-1204', priority: 'P2', openedAt: '2026-12-03T16:00:00Z' }, // 3h left
    ],
    now,
  );
  assert.deepEqual(result.map((t) => t.id), ['pos-bar', 'wifi-lobby', 'tv-1204', 'printer']);
  assert.deepEqual(result.map((t) => t.breached), [true, true, false, false]);
});

test('ties on time left go to the higher priority, then the older ticket', () => {
  const result = triage(
    [
      { id: 'b', priority: 'P2', openedAt: '2026-12-03T14:00:00Z' }, // due 18:00
      { id: 'a', priority: 'P1', openedAt: '2026-12-03T17:00:00Z' }, // due 18:00
    ],
    now,
  );
  assert.deepEqual(result.map((t) => t.id), ['a', 'b']);
});

test('closed tickets are skipped and input is not mutated', () => {
  const input = [
    { id: 'x', priority: 'P4', openedAt: now, status: 'closed' },
    { id: 'y', priority: 'P4', openedAt: now },
  ];
  const copy = structuredClone(input);
  assert.deepEqual(triage(input, now).map((t) => t.id), ['y']);
  assert.deepEqual(input, copy);
});

test('unknown priority or bad date throws', () => {
  assert.throws(() => triage([{ id: 'z', priority: 'P9', openedAt: now }], now), RangeError);
  assert.throws(() => triage([{ id: 'z', priority: 'P1', openedAt: 'nope' }], now), TypeError);
});

test('formatLeft reads like a ticket board', () => {
  assert.equal(formatLeft(2 * 3_600_000 + 15 * 60_000), '2h 15m left');
  assert.equal(formatLeft(-45 * 60_000), '45m overdue');
});
