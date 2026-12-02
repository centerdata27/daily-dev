/**
 * Uptime / SLA report from a list of outage windows.
 *
 * Approach: convert every outage to [startMs, endMs], clip it to the reporting
 * window, sort by start, then merge overlapping or touching outages so the same
 * minute of downtime is never counted twice (two monitors often report the
 * same incident). Downtime = sum of merged lengths; uptime % follows from that,
 * and the error budget is what the SLA target allows minus what was used.
 *
 * Time: O(n log n) for the sort. Space: O(n) for the merged list.
 */

const toMs = (t) => {
  const ms = t instanceof Date ? t.getTime() : typeof t === 'number' ? t : Date.parse(t);
  if (!Number.isFinite(ms)) throw new TypeError(`Invalid time: ${t}`);
  return ms;
};

/**
 * Merge overlapping or touching [start, end] intervals.
 * @param {Array<[number, number]>} intervals
 * @returns {Array<[number, number]>} sorted, non-overlapping intervals
 */
export function mergeIntervals(intervals) {
  const sorted = intervals
    .filter(([s, e]) => e > s)
    .map(([s, e]) => [s, e])
    .sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [s, e] of sorted) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  return merged;
}

/**
 * Build an SLA report for a reporting window.
 * @param {Array<{start: Date|string|number, end: Date|string|number}>} outages
 * @param {{ from: Date|string|number, to: Date|string|number, targetPct?: number }} window
 * @returns {{ totalMs: number, downtimeMs: number, uptimePct: number, incidents: number,
 *             allowedDowntimeMs: number, budgetRemainingMs: number, meetsTarget: boolean }}
 */
export function slaReport(outages, { from, to, targetPct = 99.9 }) {
  const winStart = toMs(from);
  const winEnd = toMs(to);
  if (winEnd <= winStart) throw new RangeError('Window end must be after start');
  if (!(targetPct > 0 && targetPct <= 100)) throw new RangeError('targetPct must be in (0, 100]');

  const clipped = outages.map(({ start, end }) => [
    Math.max(toMs(start), winStart),
    Math.min(toMs(end), winEnd),
  ]);
  const merged = mergeIntervals(clipped);

  const totalMs = winEnd - winStart;
  const downtimeMs = merged.reduce((sum, [s, e]) => sum + (e - s), 0);
  const uptimePct = Math.round(((totalMs - downtimeMs) / totalMs) * 100 * 1e4) / 1e4;
  const allowedDowntimeMs = Math.round(totalMs * (1 - targetPct / 100));

  return {
    totalMs,
    downtimeMs,
    uptimePct,
    incidents: merged.length,
    allowedDowntimeMs,
    budgetRemainingMs: allowedDowntimeMs - downtimeMs,
    meetsTarget: downtimeMs <= allowedDowntimeMs,
  };
}
