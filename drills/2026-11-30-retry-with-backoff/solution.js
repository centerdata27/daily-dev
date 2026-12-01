/**
 * Retry an async operation with exponential backoff (and optional jitter).
 *
 * Call `fn`; if it throws, wait `baseMs * factor^(attempt-1)` (capped at `maxMs`) and try again,
 * up to `retries` extra attempts. `shouldRetry(err)` lets callers skip retrying errors that will
 * never succeed (a 404, bad input). `sleep` and `random` are injectable so tests run instantly.
 * Time: O(retries) calls. Space: O(1).
 */
export async function retryWithBackoff(fn, {
  retries = 3,
  baseMs = 100,
  factor = 2,
  maxMs = 10_000,
  jitter = false,
  shouldRetry = () => true,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random = Math.random,
} = {}) {
  if (typeof fn !== 'function') throw new TypeError('fn must be a function');
  if (!Number.isInteger(retries) || retries < 0) throw new RangeError('retries must be a non-negative integer');

  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt > retries || !shouldRetry(err)) throw err;
      await sleep(backoffDelay(attempt, { baseMs, factor, maxMs, jitter, random }));
    }
  }
}

/**
 * Delay before retry number `attempt` (1-based). With jitter, pick a random delay between 0 and
 * the capped value ("full jitter") so many clients don't all retry at the same moment.
 */
export function backoffDelay(attempt, { baseMs = 100, factor = 2, maxMs = 10_000, jitter = false, random = Math.random } = {}) {
  const capped = Math.min(maxMs, baseMs * factor ** (attempt - 1));
  return jitter ? Math.floor(random() * capped) : capped;
}
