/**
 * Find the longest run of consecutive health checks that contains at most `maxFailures` failures.
 *
 * Approach: variable-size sliding window. Grow the window by moving `right` one check at a time and
 * count failures inside it. Whenever the count goes over budget, shrink from the left until it fits
 * again. Each index enters and leaves the window at most once, so the scan is linear.
 * Time: O(n). Space: O(1).
 *
 * @param {boolean[]} checks  true = check passed, false = check failed (one entry per interval)
 * @param {number} [maxFailures=0]  how many failed checks the stretch may tolerate
 * @returns {{ length: number, start: number, end: number }}
 *   `start`/`end` are inclusive indexes of the first longest stretch; `start = end = -1` when empty.
 */
export function longestHealthyStretch(checks, maxFailures = 0) {
  if (!Array.isArray(checks)) throw new TypeError('checks must be an array of booleans');
  if (!Number.isInteger(maxFailures) || maxFailures < 0) {
    throw new RangeError('maxFailures must be a non-negative integer');
  }

  let best = { length: 0, start: -1, end: -1 };
  let left = 0;
  let failures = 0;

  for (let right = 0; right < checks.length; right++) {
    if (typeof checks[right] !== 'boolean') {
      throw new TypeError(`checks[${right}] must be a boolean`);
    }
    if (!checks[right]) failures++;

    while (failures > maxFailures) {
      if (!checks[left]) failures--;
      left++;
    }

    const length = right - left + 1;
    if (length > best.length) best = { length, start: left, end: right };
  }

  return best;
}
