# Mini Event Emitter — build the pub/sub core that Node runs on

**Topic:** Node.js · events · **Difficulty:** medium · **Date:** 2026-12-20

## Problem
Build a small `MiniEmitter` class with `on(event, fn)`, `once(event, fn)`, `off(event, fn)`, `emit(event, ...args)` and
`listenerCount(event)`. `on` and `once` return a function that unsubscribes. `emit` calls listeners in the order they
were added and returns `true` if anyone was listening. It must behave sensibly in the tricky cases:

- A listener that removes another listener while an event is firing must not make the loop skip anyone.
- A `once` listener that emits the same event again must still run only one time.
- Emitting `'error'` when nobody listens should throw, so failures can't vanish.

## Approach
Store a `Map` from event name to an array of `{ fn, once }` records. `emit` loops over a **copy** of the array. Changing
an array while you loop over it shifts the indexes and quietly skips items, which is the classic bug here. `once` records
are removed *before* their function runs, so a re-emit inside the listener finds nothing left to call. Returning the
record-removal function from `on` gives callers an easy way to clean up without keeping a reference to `fn`.

`on`/`once` take O(1) time, while `off` and `emit` take O(k) for k listeners on that event. Space is O(total listeners).

## Why it matters
Node's streams, HTTP servers and sockets are all event emitters, and monitoring tools use the same idea: one check
publishes `disk-full` and the pager, Slack and the log each subscribe. Forgetting to unsubscribe is a common source of
memory leaks in long-running services.

## Run it
```bash
node --test 'drills/2026-12-20-mini-event-emitter/*.test.js'
```
