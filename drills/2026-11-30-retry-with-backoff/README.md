# Retry with Exponential Backoff — when a flaky call deserves a second chance

**Topic:** async JS · **Difficulty:** medium · **Date:** 2026-11-30

## Problem
Wrap an async function so that if it fails, it's tried again a few times, waiting longer before each new try
(100 ms, 200 ms, 400 ms…), never longer than a set maximum. Some errors will never succeed, so the caller must be
able to say "don't retry this one." Optionally, randomize the wait so a crowd of clients doesn't retry in lockstep.

## Approach
Loop over attempts. On success, return the result. On failure, stop and rethrow if we're out of retries or
`shouldRetry(err)` says no; otherwise sleep for `baseMs × factor^(attempt−1)`, capped at `maxMs`. With jitter on,
the wait is a random value between 0 and that cap ("full jitter"). The sleep and random functions are injectable,
so the tests check the exact delays without actually waiting.

## Why it matters
Networks, printers, payment gateways and hotel PMS APIs all fail for a second and then recover. Retrying instantly
just adds load to a system that's already struggling; backing off with jitter gives it room to recover, and skipping
retries on errors like a 404 or bad input avoids wasting time on calls that can never work.

## Run it
```bash
node --test drills/2026-11-30-retry-with-backoff
```
