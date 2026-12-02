# Uptime SLA Report — turn a pile of outage alerts into one honest uptime number

**Topic:** IT/ops · intervals & sorting · **Difficulty:** medium · **Date:** 2026-12-02

## Problem
You have a list of outage windows (`{ start, end }`, as dates, ISO strings or epoch ms) pulled from monitoring, and a
reporting window such as "November". Report total downtime, uptime %, how many distinct incidents there were, how
much downtime the SLA target (e.g. 99.9%) allows, how much of that error budget is left, and whether the target was met.
Watch out: several monitors often report the same incident with overlapping times, and some outages start before or
end after the reporting window.

## Approach
Normalize every timestamp to milliseconds, clip each outage to the window, then run the classic **merge intervals**
pattern: sort by start time and walk the list, extending the current block while the next outage starts before (or
exactly when) it ends. The merged blocks are the real incidents; their lengths sum to downtime with nothing counted
twice. Allowed downtime is `windowLength × (1 − target/100)`, and the budget left is allowed minus used.
Sorting costs O(n log n) time; the merged list is O(n) space.

## Why it matters
SLA reports drive vendor credits, client reviews and on-call decisions, so a double-counted alert can make a 99.9%
month look like a breach. The same merge-intervals logic shows up in calendar free/busy, maintenance-window
planning and badge/door access logs.

## Run it
```bash
node --test drills/2026-12-02-uptime-sla
```
