/**
 * Ticket triage: decide which open IT tickets to work on first.
 *
 * Each priority has a response target (P1 = 1h, P2 = 4h, P3 = 1 day, P4 = 3 days).
 * For every open ticket, compute its due time (openedAt + target) and how much
 * time is left. Sort so breached tickets come first (most overdue on top), then
 * everything else by least time remaining, with priority and age as tie-breakers.
 *
 * Time: O(n log n) for the sort. Space: O(n) for the result.
 */

const HOUR = 60 * 60 * 1000;

export const SLA_TARGETS = { P1: 1 * HOUR, P2: 4 * HOUR, P3: 24 * HOUR, P4: 72 * HOUR };

const toMs = (t) => {
  const ms = t instanceof Date ? t.getTime() : typeof t === 'number' ? t : Date.parse(t);
  if (!Number.isFinite(ms)) throw new TypeError(`Invalid time: ${t}`);
  return ms;
};

/**
 * @param {Array<{id: string, priority: 'P1'|'P2'|'P3'|'P4', openedAt: Date|string|number, status?: string}>} tickets
 * @param {Date|string|number} [now]
 * @param {Record<string, number>} [targets] response targets in ms per priority
 * @returns {Array<{id, priority, dueAt: number, msLeft: number, breached: boolean}>}
 */
export function triage(tickets, now = Date.now(), targets = SLA_TARGETS) {
  const nowMs = toMs(now);
  return tickets
    .filter((t) => (t.status ?? 'open') !== 'closed')
    .map((t) => {
      const target = targets[t.priority];
      if (target === undefined) throw new RangeError(`Unknown priority: ${t.priority}`);
      const openedMs = toMs(t.openedAt);
      const dueAt = openedMs + target;
      const msLeft = dueAt - nowMs;
      return { id: t.id, priority: t.priority, openedMs, dueAt, msLeft, breached: msLeft < 0 };
    })
    .sort(
      (a, b) =>
        a.msLeft - b.msLeft ||
        a.priority.localeCompare(b.priority) ||
        a.openedMs - b.openedMs,
    )
    .map(({ openedMs, ...rest }) => rest);
}

/** Human-friendly "2h 15m left" / "45m overdue". */
export function formatLeft(msLeft) {
  const mins = Math.round(Math.abs(msLeft) / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const span = h ? `${h}h ${m}m` : `${m}m`;
  return msLeft < 0 ? `${span} overdue` : `${span} left`;
}
