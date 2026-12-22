# Fewest Network Hops — trace the shortest route, and the backup route when a cable dies

**Topic:** Graphs · BFS · IT/ops · **Difficulty:** easy–medium · **Date:** 2026-12-22

## Problem
You get a list of two-way links between network devices, like `['switch-1', 'core']`. Write
`fewestHops(links, from, to, { down })` that returns the route with the fewest hops as
`{ hops, path }`, or `null` when `to` can't be reached. Links named in `down` (in either order)
are treated as broken, so you can ask what the route becomes after a failure. Starting and ending
on the same device is 0 hops. Duplicate links, self-loops and cycles must not break it, and a
malformed link throws a `TypeError`.

## Approach
Turn the links into an adjacency list (skipping broken links and self-loops), then run a
breadth-first search from `from`. BFS works outward one ring at a time (all devices 1 hop
away, then 2, and so on), so the first time it touches `to` it has found a shortest route. A
`prev` map remembers which device each one was reached from; it doubles as the "visited" set,
and walking it back from `to` rebuilds the path. The queue is read with a moving index instead
of `shift()` so each step stays O(1). Time O(V + E), space O(V + E).

## Why it matters
This is the shape of a lot of network questions: "how many hops from this laptop to the
internet?", "if the firewall uplink fails, is there still a path?", "which devices lose
connectivity when this switch goes down?". BFS is also the core of `traceroute`-style reasoning,
dependency impact checks, and finding the shortest chain in any unweighted graph.

## Run it
```bash
node --test 'drills/2026-12-22-fewest-network-hops/*.test.js'
```
