/**
 * Memoize a function, but let each cached answer expire after `ttlMs`.
 *
 * Approach: a closure keeps a private Map of key -> { value, expiresAt }.
 * On each call, build a key from the arguments; if there is an entry that
 * hasn't expired, return it, otherwise call the real function and store the
 * result. If the result is a Promise, the Promise itself is cached, so calls
 * made while a lookup is still running share it instead of firing duplicates;
 * if it rejects, the entry is removed so the next call retries. The clock is
 * injectable (`now`) so expiry can be tested without waiting.
 *
 * Time: O(1) per call plus the cost of building the key.
 * Space: O(k) for k distinct live keys (expired ones are dropped when touched
 * or swept by `prune()`).
 *
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {{ ttlMs: number, key?: (...args: Parameters<F>) => string, now?: () => number }} options
 * @returns {F & { clear: () => void, prune: () => number, readonly size: number }}
 */
export function memoizeTTL(fn, { ttlMs, key = (...args) => JSON.stringify(args), now = Date.now }) {
  if (!(ttlMs > 0)) throw new RangeError('ttlMs must be a positive number');
  const cache = new Map();

  function memoized(...args) {
    const k = key(...args);
    const hit = cache.get(k);
    if (hit && hit.expiresAt > now()) return hit.value;

    const value = fn.apply(this, args);
    const entry = { value, expiresAt: now() + ttlMs };
    cache.set(k, entry);

    if (value && typeof value.then === 'function') {
      // Only evict if this exact entry is still the cached one.
      value.then(undefined, () => {
        if (cache.get(k) === entry) cache.delete(k);
      });
    }
    return value;
  }

  memoized.clear = () => cache.clear();
  memoized.prune = () => {
    const t = now();
    let removed = 0;
    for (const [k, entry] of cache) {
      if (entry.expiresAt <= t) {
        cache.delete(k);
        removed += 1;
      }
    }
    return removed;
  };
  Object.defineProperty(memoized, 'size', { get: () => cache.size });
  return memoized;
}
