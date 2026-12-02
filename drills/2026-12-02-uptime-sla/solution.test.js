import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeIntervals, slaReport } from './solution.js';

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
// A 30-day window: November 2026.
const window = { from: '2026-11-01T00:00:00Z', to: '2026-12-01T00:00:00Z' };

test('mergeIntervals merges overlapping and touching ranges, unsorted input', () => {
  assert.deepEqual(
    mergeIntervals([[10, 20], [1, 3], [2, 5], [20, 25], [30, 31]]),
    [[1, 5], [10, 25], [30, 31]],
  );
});

test('mergeIntervals drops empty/backwards ranges and does not mutate input', () => {
  const input = [[5, 5], [9, 4], [1, 2]];
  assert.deepEqual(mergeIntervals(input), [[1, 2]]);
  assert.deepEqual(input, [[5, 5], [9, 4], [1, 2]]);
});

test('no outages means 100% uptime and the full error budget', () => {
  const r = slaReport([], window);
  assert.equal(r.totalMs, 30 * DAY);
  assert.equal(r.downtimeMs, 0);
  assert.equal(r.uptimePct, 100);
  assert.equal(r.incidents, 0);
  assert.equal(r.allowedDowntimeMs, 43.2 * MIN); // 99.9% of 30 days
  assert.equal(r.meetsTarget, true);
});

test('overlapping alerts for the same incident are counted once', () => {
  const r = slaReport([
    { start: '2026-11-10T03:00:00Z', end: '2026-11-10T03:20:00Z' }, // ping monitor
    { start: '2026-11-10T03:05:00Z', end: '2026-11-10T03:30:00Z' }, // HTTP monitor
    { start: '2026-11-20T12:00:00Z', end: '2026-11-20T12:10:00Z' },
  ], window);
  assert.equal(r.downtimeMs, 40 * MIN);
  assert.equal(r.incidents, 2);
  assert.equal(r.meetsTarget, true);
  assert.equal(r.budgetRemainingMs, 3.2 * MIN);
});

test('outages are clipped to the reporting window', () => {
  const r = slaReport([
    { start: '2026-10-31T23:50:00Z', end: '2026-11-01T00:15:00Z' }, // started last month
    { start: '2026-11-30T23:55:00Z', end: '2026-12-01T01:00:00Z' }, // runs into next month
    { start: '2026-12-05T00:00:00Z', end: '2026-12-05T01:00:00Z' }, // entirely outside
  ], window);
  assert.equal(r.downtimeMs, 20 * MIN);
  assert.equal(r.incidents, 2);
});

test('blowing the budget flips meetsTarget and goes negative', () => {
  const r = slaReport(
    [{ start: Date.UTC(2026, 10, 15, 0, 0), end: Date.UTC(2026, 10, 15, 1, 0) }],
    { ...window, targetPct: 99.95 },
  );
  assert.equal(r.downtimeMs, 60 * MIN);
  assert.equal(r.allowedDowntimeMs, 21.6 * MIN);
  assert.equal(r.meetsTarget, false);
  assert.ok(r.budgetRemainingMs < 0);
  assert.equal(r.uptimePct, 99.8611);
});

test('rejects bad windows, targets and timestamps', () => {
  assert.throws(() => slaReport([], { from: window.to, to: window.from }), RangeError);
  assert.throws(() => slaReport([], { ...window, targetPct: 0 }), RangeError);
  assert.throws(() => slaReport([{ start: 'nope', end: window.to }], window), TypeError);
});
