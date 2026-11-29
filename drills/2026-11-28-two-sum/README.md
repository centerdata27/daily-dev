# Two Sum — trading memory for speed

**Topic:** hash maps · **Difficulty:** easy · **Date:** 2026-11-28

## Problem
Given an array of numbers and a target, return the indices of the two numbers that add up to the target.

## Approach
The brute-force answer checks every pair: O(n²). Instead, walk the array once and keep a `Map` of values already seen.
For each number, the only partner that works is `target - number`. If that partner is already in the map, we're done.

## Why it matters
"Can I remember what I've seen so I don't search again?" is the idea behind caching, indexing and deduplication —
the same trade-off you make when you add a database index or a CDN cache.

## Run it
```bash
node --test drills/2026-11-28-two-sum
```
