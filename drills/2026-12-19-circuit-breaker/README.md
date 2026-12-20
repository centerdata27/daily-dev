# Circuit Breaker — stop calling a service that is already down

**Topic:** Async JS · state machines · **Difficulty:** medium · **Date:** 2026-12-19

## Problem
Write `circuitBreaker(fn, { maxFailures, resetMs, isFailure })`, which wraps an async function. After `maxFailures`
failures in a row, stop calling `fn` and reject at once with a `CircuitOpenError`. Once `resetMs` has passed, let a single
trial call through: if it works, go back to normal; if it fails, wait another `resetMs`. Errors that `isFailure` returns
`false` for (a 404, say) don't count, because the service did answer.

## Approach
Keep one of three states in a closure: `closed` (calls flow), `open` (calls are refused) and `half-open` (one trial call
is running). The first call after the wait moves the state to `half-open` before it awaits anything, so any other call
made meanwhile is refused and only one trial runs.
The tricky part is slow calls. One that started before the outage may succeed after the circuit has opened, and that old
news shouldn't close it. Each state change bumps an `era` counter, and a result only counts if its era is still current.
The clock is passed in as `now`, so the tests never sleep. O(1) time and space per call.

## Why it matters
When a directory server or payment API goes down, every caller that waits on it ties up connections, and the outage
spreads. Failing fast keeps the rest of the system responsive and gives the broken service room to recover. Pair it with
a timeout, since a call that hangs forever never reports a failure.

## Run it
```bash
node --test 'drills/2026-12-19-circuit-breaker/*.test.js'
```
