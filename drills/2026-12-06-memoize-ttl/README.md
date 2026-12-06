# Memoize with TTL — cache slow lookups without serving stale answers forever

**Topic:** Closures & utilities · **Difficulty:** easy–medium · **Date:** 2026-12-06

## Problem
Write `memoizeTTL(fn, { ttlMs })` that wraps a function so repeat calls with the same arguments return the
saved answer instead of running it again, but only for `ttlMs` milliseconds; after that the next call runs
the real function and refreshes the answer. It should also behave well with async functions: two calls made
at the same moment should share one request, and a failed request must not stay cached. Add `clear()`,
`prune()` (drop expired entries) and a `size` getter, and allow a custom key function.

## Approach
A closure holds a private `Map` from key to `{ value, expiresAt }`. Each call builds a key (by default
`JSON.stringify` of the arguments), returns the stored value if it hasn't expired, and otherwise calls the
real function and stores the result with a fresh expiry time. For async functions the Promise is what gets
stored, so overlapping callers get the same Promise; a rejection handler deletes that entry (only if it is
still the current one) so the next call tries again. The clock is passed in as `now`, which lets the tests
move time forward instead of sleeping. O(1) per call plus key building; O(k) space for k live keys.

## Why it matters
Scripts that check DNS, look up users in a directory, or call a rate-limited API often ask the same question
many times in a few seconds. A short TTL cache cuts that load while still noticing changes, and sharing the
in-flight request stops a burst of identical calls from hammering the service at once.

## Run it
```bash
node --test drills/2026-12-06-memoize-ttl/solution.test.js
```
