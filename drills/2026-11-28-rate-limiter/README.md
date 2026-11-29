# Rate Limiter — keeping one noisy client from taking down everyone

**Topic:** queues / sliding window · **Difficulty:** medium · **Date:** 2026-11-28

## Problem
Build a limiter that lets each client make at most `limit` requests in any rolling `windowMs` period,
and tells a blocked client how long to wait before trying again.

## Approach
Keep a queue of recent request timestamps per client. On each request, drop timestamps that are older than the window,
then allow the request only if the queue has room. Blocked requests aren't recorded, so retrying too early doesn't
push the client's wait further out. Each timestamp is added once and removed once, so it's O(1) per request on average.

## Why it matters
This is what protects login pages from password-guessing, APIs from runaway scripts, and help desks from ticket floods.
The `retryAfterMs` value maps straight onto the HTTP `Retry-After` header that well-behaved APIs return with a 429.

## Run it
```bash
node --test drills/2026-11-28-rate-limiter
```
