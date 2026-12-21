/**
 * Debounce: wait until calls stop for `wait` ms, then run `fn` once with the latest arguments.
 *
 * Approach: a closure keeps one pending timer plus the latest arguments and `this`. Every call
 * clears the old timer and starts a new one. With `leading: true` the first call of a burst runs
 * right away; the trailing call then only runs if more calls arrived during the burst.
 * `cancel()` drops a pending call and `flush()` runs it immediately.
 *
 * Time: O(1) per call. Space: O(1) — only the latest arguments are kept.
 *
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {number} wait milliseconds of quiet before running
 * @param {{ leading?: boolean, trailing?: boolean }} [options]
 */
export function debounce(fn, wait, { leading = false, trailing = true } = {}) {
  if (typeof fn !== 'function') throw new TypeError('fn must be a function');
  if (!Number.isFinite(wait) || wait < 0) throw new RangeError('wait must be a non-negative number');

  let timer = null;
  let pendingArgs = null; // set when a trailing call is owed
  let pendingThis = null;
  let lastResult;

  const invoke = () => {
    const args = pendingArgs;
    const ctx = pendingThis;
    pendingArgs = pendingThis = null;
    lastResult = fn.apply(ctx, args);
    return lastResult;
  };

  const onTimeout = () => {
    timer = null;
    if (trailing && pendingArgs) invoke();
    pendingArgs = pendingThis = null;
  };

  function debounced(...args) {
    const isNewBurst = timer === null;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(onTimeout, wait);

    pendingArgs = args;
    pendingThis = this;
    if (leading && isNewBurst) invoke(); // clears pendingArgs, so no trailing call unless more arrive
    return lastResult;
  }

  debounced.cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    pendingArgs = pendingThis = null;
  };

  debounced.flush = () => {
    if (timer === null) return lastResult;
    clearTimeout(timer);
    timer = null;
    return pendingArgs ? invoke() : lastResult;
  };

  debounced.pending = () => timer !== null && pendingArgs !== null;

  return debounced;
}
