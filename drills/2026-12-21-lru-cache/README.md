# LRU Cache — keep the hot stuff, drop the stale stuff

**Topic:** Hash maps · cache design · **Difficulty:** medium · **Date:** 2026-12-21

## Problem
Build an `LRUCache` class that holds at most `capacity` entries. `get(key)` returns the value and counts as a use;
`set(key, value)` adds or updates an entry, and if that pushes the cache over capacity, the entry that was used
longest ago is evicted. Also support `has(key)` (a peek that does not count as a use), `delete(key)`, a `size`
getter, `keys()` in most-to-least recently used order, and an optional `onEvict(key, value)` callback.
Bad capacity (zero, negative, non-integer) or a non-function `onEvict` throws.

## Approach
The classic answer is a hash map plus a doubly linked list. In JavaScript, a `Map` already gives you both: lookups
are O(1) and it keeps keys in insertion order. To mark a key as recently used, delete it and set it again so it
moves to the end. The oldest key is then always the first one in the Map, so eviction is just
`map.entries().next().value`. Every operation is O(1) time; space is O(capacity).

## Why it matters
LRU is how many real caches stay small and useful: DNS resolvers, CDN edges, database buffer pools, and in-app
caches for API responses or user sessions. The `onEvict` hook is the practical part: it is where you close a
file handle or connection, or write a dirty entry back to storage before it is dropped.

## Run it
```bash
node --test 'drills/2026-12-21-lru-cache/*.test.js'
```
