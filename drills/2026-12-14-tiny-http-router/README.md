# Tiny HTTP Router — turn `/users/42` into `params.id = "42"` with zero frameworks

**Topic:** Node.js · HTTP · **Difficulty:** medium · **Date:** 2026-12-14

## Problem
Build `createRouter()` for Node's built-in `http` module. Routes are registered with `router.get(pattern, handler)`,
`router.post(...)` or `router.add(method, pattern, handler)` and can be chained. Patterns support `:name` segments
(captured into `params`) and a final `*` that captures the rest of the path as `params.rest`.
`router.match(method, url)` returns `{ status, handler, params, query }` and must:
ignore the query string and a trailing slash, percent-decode params, return **404** when no route fits the path,
**405** with the list of allowed methods when the path exists under a different method, and **400** for broken
percent-encoding. `router.handle(req, res)` sends JSON responses, using the handler's `{ status, body }`, and turns
a thrown or rejected handler into a **500** instead of crashing the server.

## Approach
Split each pattern into segments once, when it's registered. For each request, split the path the same way and
walk the segments side by side: literal segments must be equal, `:name` segments capture the value, a final `*`
grabs whatever is left, and the counts must line up. While scanning, remember which methods matched the path so a
miss can be told apart as 404 vs 405. Keeping `match` pure (no sockets) makes the routing logic easy to unit test;
`handle` is a thin wrapper around it.
Time O(r · s) per request for r routes with s segments; space O(r · s) for the route table.

## Why it matters
Every web framework (Express, Fastify, Hono) has a router at its core, and knowing how it works makes their
behavior — route order, 404 vs 405, why `/users/me` must be registered before `/users/:id` — much less mysterious.
For IT work, a tiny built-in server like this is perfect for a health-check endpoint or an internal status page
without pulling in any dependencies.

## Run it
```bash
node --test 'drills/2026-12-14-tiny-http-router/*.test.js'
```
