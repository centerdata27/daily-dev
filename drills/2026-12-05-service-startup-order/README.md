# Service Startup Order — boot a stack in the right order, and name the loop when you can't

**Topic:** Graphs · topological sort · **Difficulty:** medium · **Date:** 2026-12-05

## Problem
You get a map of services to the services they need running first, like `{ web: ['api'], api: ['db'] }`.
Return the order to start them in, grouped into waves: everything in one wave can start at the same time,
and each wave only depends on earlier ones. A dependency that never appears as a key is still a service and
must be started. If the dependencies loop (A needs B, B needs A), there is no valid order: say so, show one
actual loop, and list every service that is stuck because of it.

## Approach
Kahn's algorithm. For each service, count its unmet dependencies and remember who is waiting on it. All
services at zero form the first wave. Starting a wave lowers the count of everyone waiting on those
services, and anything that drops to zero joins the next wave. Each wave is sorted so the output is stable.
If services are left when no more can start, they are blocked. Every blocked service has at least one
blocked dependency, so following blocked dependencies from any of them must come back to a service already
visited; that stretch is the loop. O(V + E + V log V) time, O(V + E) space.

## Why it matters
This is what docker compose, systemd and Kubernetes init ordering do under the hood. Knowing it lets you
plan a safe restart after a power outage or patch night ("database and cache first, then the API, then the
web tier"), and when a change sneaks in a circular dependency you can point at the exact loop instead of
a stack that just hangs on boot.

## Run it
```bash
node --test drills/2026-12-05-service-startup-order/solution.test.js
```
