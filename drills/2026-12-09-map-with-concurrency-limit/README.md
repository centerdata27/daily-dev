# Map with Concurrency Limit — check 500 hosts without firing 500 requests at once

**Topic:** Async JS · concurrency · **Difficulty:** medium · **Date:** 2026-12-09

## Problem
Write `mapWithLimit(items, limit, worker)`. It calls the async `worker(item, index)` for every item and resolves
to an array of results **in the same order as the input**, but at no moment may more than `limit` worker calls be
running. If any call throws, the returned promise rejects with that error and no new items are started.
Also write `mapSettledWithLimit`, which has the same limit but never rejects: each slot becomes
`{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`, like `Promise.allSettled`.
Bad arguments (a limit that isn't a positive integer, a worker that isn't a function) should reject.

## Approach
Start `min(limit, items.length)` "lanes" — small async loops that share one `next` index counter. A lane claims an
index with `next++` (synchronous, so two lanes can never grab the same item), awaits the worker, writes the result
into `results[index]`, then claims the next one. When a lane finishes a job it immediately picks up more work, so
the pool stays full without any timers or polling. Writing by index keeps output order stable no matter which
calls finish first. A shared `failed` flag stops lanes from claiming new items after the first error, and
`Promise.all` over the lanes surfaces that error. The settled version just wraps the worker in a try/catch.
O(n) scheduling overhead, O(n) memory for results.

## Why it matters
`Promise.all(hosts.map(ping))` launches everything at once — fine for 5 hosts, a problem for 5,000: you can run out
of sockets or file handles, trip an API's rate limit, or look like a scan to the firewall. A concurrency cap is how
real tools (health-check sweeps, bulk user provisioning, backup uploads) stay fast but polite, and the settled
variant is what you want for reports where one dead host shouldn't hide the other 499 results.

## Run it
```bash
node --test 'drills/2026-12-09-map-with-concurrency-limit/*.test.js'
```
