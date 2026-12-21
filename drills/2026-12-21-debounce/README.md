# Debounce — run once when the noise stops

**Topic:** Closures & utilities · **Difficulty:** medium · **Date:** 2026-12-21

## Problem
Write `debounce(fn, wait, options)`. It returns a wrapped function that delays calling `fn` until `wait` ms have
passed with no new calls, and then calls it once with the most recent arguments and `this`. Support two options:
`leading` (call on the first hit of a burst) and `trailing` (call when the burst ends, on by default). The wrapper
also gets `cancel()` to throw away a pending call, `flush()` to run it right now, and `pending()` to ask whether a
call is waiting. Bad input (a non-function, or a negative or non-numeric wait) throws.

## Approach
A closure holds three things: the current timer, the latest arguments, and the latest `this`. Each call clears the
timer and starts a fresh one, so the timer only fires after a quiet gap. With `leading`, a call that starts a new
burst (no timer running) runs `fn` at once and clears the saved arguments. That way a single click doesn't also fire
a trailing call; the trailing call only happens if more calls arrived during the burst.
The tests use Node's built-in fake timers (`t.mock.timers`), so they check exact timing without real waiting.
O(1) time per call and O(1) space.

## Why it matters
Debounce keeps noisy events from flooding a system: search-as-you-type requests, autosave on every keystroke,
or a file watcher that sees ten change events for one save and should rebuild or restart a service only once.
`flush()` is the piece people forget: it lets you save the last change before a page or process shuts down.

## Run it
```bash
node --test 'drills/2026-12-21-debounce/*.test.js'
```
