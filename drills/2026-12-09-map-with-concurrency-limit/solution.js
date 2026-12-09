/**
 * Run an async `worker` over every item, but never with more than `limit` calls in flight at once.
 *
 * Approach: start `limit` "lanes". Each lane loops: grab the next unclaimed index (a shared counter),
 * await the worker for it, store the result at that same index, repeat until no items are left.
 * Because results are written by index, output order matches input order even though calls finish
 * out of order. On the first failure we stop handing out new items and reject with that error
 * (calls already running are allowed to finish, but their results are ignored).
 *
 * Time: O(n) scheduling overhead (each item is claimed once). Space: O(n) for the results array.
 *
 * @template T, R
 * @param {Iterable<T>} items
 * @param {number} limit - max concurrent worker calls (positive integer)
 * @param {(item: T, index: number) => Promise<R> | R} worker
 * @returns {Promise<R[]>}
 */
export async function mapWithLimit(items, limit, worker) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');
  if (typeof worker !== 'function') throw new TypeError('worker must be a function');

  const list = Array.from(items);
  const results = new Array(list.length);
  let next = 0;
  let failed = false;

  async function lane() {
    while (!failed && next < list.length) {
      const i = next++; // claim synchronously so two lanes never take the same item
      try {
        results[i] = await worker(list[i], i);
      } catch (err) {
        failed = true;
        throw err;
      }
    }
  }

  const lanes = Array.from({ length: Math.min(limit, list.length) }, lane);
  await Promise.all(lanes);
  return results;
}

/**
 * Like mapWithLimit, but never rejects: every item gets a settled record, so one bad host
 * doesn't hide the results for all the others.
 *
 * @template T, R
 * @param {Iterable<T>} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R> | R} worker
 * @returns {Promise<Array<{ status: 'fulfilled', value: R } | { status: 'rejected', reason: unknown }>>}
 */
export function mapSettledWithLimit(items, limit, worker) {
  return mapWithLimit(items, limit, async (item, i) => {
    try {
      return { status: 'fulfilled', value: await worker(item, i) };
    } catch (reason) {
      return { status: 'rejected', reason };
    }
  });
}
