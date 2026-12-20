# Port Range Compressor — turn a long port list into a short firewall rule

**Topic:** Arrays & strings · **Difficulty:** easy · **Date:** 2026-12-20

## Problem
Write `compressPorts(ports)`, which turns a list of port numbers into a compact spec: `[443, 80, 81, 82]` becomes
`"80-82,443"`. The input can be unsorted and contain duplicates. Then write the reverse, `expandPorts(spec)`, which
returns the sorted list of unique ports. Ports outside 1–65535, malformed items such as `"80,,443"`, and backwards
ranges such as `"90-80"` must throw instead of being silently skipped.

## Approach
Remove duplicates with a `Set`, sort, and walk the list once. If a port is exactly one more than the end of the current
run, extend that run. Otherwise start a new one. Sorting first is what makes a single pass enough.
One JavaScript trap: `sort()` with no comparator compares values as text, so `[9, 10, 100]` becomes `[10, 100, 9]`.
Numbers need `(a, b) => a - b`.
Compressing takes O(n log n) time and O(n) space. Expanding collects ports in a `Set`, so overlapping ranges merge on
their own.

## Why it matters
Firewall rules and port scanners such as `nmap` accept ranges like `80-82,443`. Short specs are easier to review, and
expanding two of them makes it simple to compare the ports a rule allows with the ports a server really uses.

## Run it
```bash
node --test 'drills/2026-12-20-port-range-compressor/*.test.js'
```
