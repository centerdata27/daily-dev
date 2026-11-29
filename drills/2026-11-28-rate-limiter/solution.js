/**
 * Sliding-window rate limiter: allow at most `limit` requests per client in any `windowMs` span.
 *
 * Each client keeps a queue of the timestamps of its allowed requests. On every request we drop
 * timestamps older than the window, then allow the request only if there's room left.
 * Time: O(1) amortized per request (each timestamp is added and removed once).
 * Space: O(clients × limit).
 */
export function createRateLimiter({ limit, windowMs }) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');
  if (!(windowMs > 0)) throw new RangeError('windowMs must be greater than 0');

  const hits = new Map(); // clientId -> array of timestamps (oldest first)

  return function allow(clientId, now = Date.now()) {
    const times = hits.get(clientId) ?? [];

    // Forget requests that have slid out of the window.
    while (times.length && now - times[0] >= windowMs) times.shift();

    if (times.length >= limit) {
      hits.set(clientId, times);
      return { allowed: false, retryAfterMs: windowMs - (now - times[0]) };
    }

    times.push(now);
    hits.set(clientId, times);
    return { allowed: true, remaining: limit - times.length };
  };
}
