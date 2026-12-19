# Subnet Matcher — find which network an IP belongs to

**Topic:** IT/ops · networking & bit masks · **Difficulty:** medium · **Date:** 2026-12-18

## Problem
Write `createSubnetMatcher(entries)`, which takes `[cidr, value]` pairs such as `['10.20.30.0/24', 'guest-wifi']`
and returns a function that looks up an IPv4 address. Subnets can overlap, and the most specific one must win:
`10.20.30.7` belongs to a `/24` before the `/8` around it. Return the matching `{ cidr, value }`, or `null` if no
subnet contains the address. Malformed addresses and blocks throw a `TypeError`.

## Approach
An IPv4 address is just a 32-bit number, and a `/24` means "only the first 24 bits matter". Store the subnets in one
`Map` per prefix length, keyed by network number. For a lookup, go from the longest prefix to the shortest, mask the
address to that length, and check the `Map`. The first hit is the most specific match.
Two JavaScript traps: bitwise operators return *signed* numbers, so `>>> 0` is needed to keep `192.168.x.x` positive,
and `x << 32` does nothing because shifts wrap at 32, so `/0` needs its own case.
Building takes O(n) time and space. A lookup does at most 33 `Map` checks, however many subnets there are.

## Why it matters
Longest-prefix match is the rule routers use to pick where a packet goes. The same lookup lets an IT team label raw
IPs in firewall or DHCP logs with a site or VLAN name, or check whether a login came from a trusted network.

## Run it
```bash
node --test 'drills/2026-12-18-subnet-matcher/*.test.js'
```
