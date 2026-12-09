/**
 * Find the smallest integer n in [lo, hi] for which `isBad(n)` is true, assuming the
 * predicate is monotonic: every value before the first bad one is good, every value after is bad.
 * Returns `hi + 1` if nothing in the range is bad (a "not found" that still sorts correctly).
 *
 * Approach: binary search on the answer. Keep a half-open window [left, right) where the first
 * bad value must live; test the midpoint and throw away the half that can't contain it.
 * Time: O(log(hi - lo)) predicate calls. Space: O(1).
 *
 * @param {number} lo - first candidate (integer)
 * @param {number} hi - last candidate (integer, >= lo - 1)
 * @param {(n: number) => boolean} isBad
 * @returns {number}
 */
export function firstBad(lo, hi, isBad) {
  if (!Number.isInteger(lo) || !Number.isInteger(hi)) throw new TypeError('lo and hi must be integers');
  if (typeof isBad !== 'function') throw new TypeError('isBad must be a function');

  let left = lo;
  let right = hi + 1; // exclusive
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2); // avoids overflow-style bugs on huge ranges
    if (isBad(mid)) right = mid; // mid might be the first bad one; keep it
    else left = mid + 1; // mid is good, so the answer is strictly after it
  }
  return left;
}

/**
 * Return the index of the first element in a sorted array that is >= target
 * (array.length if there is none). Built on firstBad.
 * Time: O(log n). Space: O(1).
 *
 * @param {number[]} sorted - ascending
 * @param {number} target
 */
export function lowerBound(sorted, target) {
  return firstBad(0, sorted.length - 1, (i) => sorted[i] >= target);
}

/**
 * Slice the entries of an ascending, timestamp-sorted log whose time falls in [start, end).
 * Two binary searches instead of scanning every line: O(log n + k) for k matches.
 *
 * @template {{ t: number }} E
 * @param {E[]} entries - sorted by `t` ascending
 * @param {number} start - inclusive
 * @param {number} end - exclusive
 * @returns {E[]}
 */
export function entriesBetween(entries, start, end) {
  if (end <= start) return [];
  const from = firstBad(0, entries.length - 1, (i) => entries[i].t >= start);
  const to = firstBad(from, entries.length - 1, (i) => entries[i].t >= end);
  return entries.slice(from, to);
}
