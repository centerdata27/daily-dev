# Bisect the First Bad Build — find the breaking change in 20 checks, not 1,000,000

**Topic:** Sorting & searching · binary search · **Difficulty:** easy–medium · **Date:** 2026-12-09

## Problem
Builds are numbered `lo` through `hi`. At some point one broke, and every build after it is broken too. Given a
function `isBad(n)` that tests one build, write `firstBad(lo, hi, isBad)` that returns the first broken build
number, or `hi + 1` if none are broken. Each check is expensive, so call `isBad` as few times as you can.
Then reuse it for two everyday searches: `lowerBound(sorted, target)` (index of the first value `>= target`) and
`entriesBetween(entries, start, end)`, which pulls the log entries with timestamps in `[start, end)` from a
time-sorted log without scanning every line.

## Approach
Because "good, good, …, good, bad, bad, …" is sorted, we can binary search on it. Keep a window `[left, right)`
that must contain the first bad build. Check the middle: if it's bad, the answer is the middle or earlier, so move
`right` to it; if it's good, the answer is after it, so move `left` past it. The window halves every step, so a
million builds take at most ~20 checks. `lowerBound` and `entriesBetween` are the same search with a different
question ("is this value at least the target?"). O(log n) time, O(1) extra space.

## Why it matters
This is exactly what `git bisect` does, and the same trick finds the first config push that broke a service, the
patch level where a driver started failing, or the minute a metric crossed a threshold. Searching a sorted log by
timestamp with two binary searches is also how you jump to "everything between 02:00 and 02:15" in a huge
incident export instead of reading it top to bottom.

## Run it
```bash
node --test 'drills/2026-12-09-bisect-first-bad-build/*.test.js'
```
