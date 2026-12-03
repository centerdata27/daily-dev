# Ticket Triage — which IT ticket do I work on next?

**Topic:** IT/ops · sorting with tie-breakers · **Difficulty:** easy · **Date:** 2026-12-03

## Problem
You have a list of open tickets (`{ id, priority, openedAt }`) and response targets per priority
(P1 = 1h, P2 = 4h, P3 = 1 day, P4 = 3 days). Return the tickets in the order a tech should work them,
with each ticket's due time, time left, and whether it has already breached its target. Skip closed tickets.

## Approach
Turn each ticket into `dueAt = openedAt + target` and `msLeft = dueAt − now`, then sort by `msLeft`
ascending. Overdue tickets have negative time left, so they land on top automatically, most overdue first.
When two tickets are due at the same moment, the higher priority wins, then the older ticket.
O(n log n) time for the sort, O(n) space.

## Why it matters
Sorting by priority alone hides the P2 that has been waiting six hours behind a fresh P1. Sorting by
time left to breach is how a service desk keeps its SLA, and the same pattern works for housekeeping
requests, guest callbacks or maintenance work orders.

## Run it
```bash
node --test drills/2026-12-03-ticket-triage
```
