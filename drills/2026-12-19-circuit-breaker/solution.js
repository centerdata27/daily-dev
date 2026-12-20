/** Thrown instead of calling the service while the circuit is open. */
export class CircuitOpenError extends Error {
  constructor(retryInMs) {
    super(`Circuit is open, retry in ${retryInMs} ms`);
    this.name = 'CircuitOpenError';
    this.retryInMs = retryInMs;
  }
}

/**
 * Wrap an async function so that a run of failures stops further calls for a while.
 *
 * Approach: a three-state machine kept in a closure.
 *   closed    -> calls go through; `maxFailures` failures in a row open the circuit
 *   open      -> calls fail at once until `resetMs` has passed
 *   half-open -> one trial call goes through; success closes, failure re-opens
 * Every state change bumps `era`. A call remembers the era it started in, and its
 * result is ignored if the era has moved on, so a slow old call can't close (or
 * re-open) the circuit on out-of-date news.
 *
 * Time: O(1) overhead per call. Space: O(1).
 *
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {{ maxFailures?: number, resetMs?: number, isFailure?: (err: unknown) => boolean,
 *           now?: () => number }} [options] `isFailure` returns false for errors that
 *   prove the service is up, such as a 404.
 * @returns {((...args: Parameters<F>) => Promise<Awaited<ReturnType<F>>>) & { readonly state: string }}
 */
export function circuitBreaker(fn, {
  maxFailures = 3, resetMs = 30_000, isFailure = () => true, now = Date.now,
} = {}) {
  if (!Number.isInteger(maxFailures) || maxFailures < 1) {
    throw new RangeError('maxFailures must be a positive integer');
  }
  if (!(resetMs > 0)) throw new RangeError('resetMs must be a positive number');

  let state = 'closed';
  let failures = 0;
  let retryAt = 0;
  let era = 0;

  function moveTo(next) {
    state = next;
    failures = 0;
    era += 1;
    if (next === 'open') retryAt = now() + resetMs;
  }

  function record(failed, startedIn) {
    if (startedIn !== era) return; // stale result from before a state change
    if (!failed) {
      failures = 0;
      if (state === 'half-open') moveTo('closed');
    } else if (state === 'half-open' || ++failures >= maxFailures) {
      moveTo('open');
    }
  }

  async function guarded(...args) {
    if (state === 'open' && now() >= retryAt) moveTo('half-open');
    else if (state !== 'closed') throw new CircuitOpenError(Math.max(0, retryAt - now()));

    const startedIn = era;
    let result;
    try {
      result = await fn.apply(this, args);
    } catch (err) {
      record(isFailure(err), startedIn);
      throw err;
    }
    record(false, startedIn);
    return result;
  }

  return Object.defineProperty(guarded, 'state', { get: () => state });
}
