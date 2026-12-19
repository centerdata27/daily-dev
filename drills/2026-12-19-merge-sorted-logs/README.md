# Merge Sorted Logs — one timeline from many servers, without loading it all

**Topic:** Heaps · k-way merge · generators · **Difficulty:** hard · **Date:** 2026-12-19

## Problem
Write `mergeSorted(sources, keyOf)`. Each source is already sorted (say, one log per server, ordered by time), and the
result is a generator that yields every entry in overall order. Entries with equal keys keep the order of the sources.
Sources may be huge or even endless, so read them one entry at a time. If a source turns out not to be sorted, throw a
`RangeError`.

## Approach
The next entry overall must be the next unread entry of *some* source, so only those k candidates need to be in memory.
Keep them in a min-heap: an array where each item comes before its children at `2i + 1` and `2i + 2`, so the smallest
is always at index 0. Yield the root, replace it with the next entry from the same source, and sift that down into place.
Replacing the root takes one sift, where a separate pop and push would take two.
The `finally` block closes the sources that are still open, even if the caller leaves the loop early with `break`.
For n entries in k sources: O(n log k) time and O(k) space.

## Why it matters
During an incident, the web, database and firewall logs only tell the story once they are on one timeline. Databases use
the same merge to combine sorted chunks on disk when the data is too big to sort in memory.

## Run it
```bash
node --test 'drills/2026-12-19-merge-sorted-logs/*.test.js'
```
