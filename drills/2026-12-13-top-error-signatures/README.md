# Top Error Signatures — turn 10,000 "different" errors into the 3 bugs that actually matter

**Topic:** Hash maps · strings · **Difficulty:** easy–medium · **Date:** 2026-12-13

## Problem
Write `normalizeMessage(message)`, which replaces the parts of a log message that change on every line with
placeholders: quoted values become `<str>`, UUIDs `<uuid>`, IPv4 addresses `<ip>`, long hex IDs (or `0x…`)
`<hex>`, and numbers that start a word `<n>` (so `1500ms` → `<n>ms`, but `user42` is left alone). Extra
whitespace collapses to single spaces.
Then write `topSignatures(messages, { k = 5 })`, which takes any iterable of messages, groups them by normalized
signature, and returns the `k` most common as `{ signature, count, example }`, where `example` is the first raw
message seen for that group. Ties keep first-seen order, blank lines are skipped, and a non-integer or < 1 `k`,
a non-iterable input, or a non-string message throws.

## Approach
`normalizeMessage` runs an ordered list of regex replacements, most specific first: quotes before numbers (so
`"order 12"` collapses as one value) and UUIDs/IPs before plain numbers (so `10.0.0.8` doesn't become
`<n>.<n>.<n>.<n>`). `topSignatures` makes one pass with a `Map` from signature to `{ count, example }`, then
sorts the groups by count. A `Map` remembers insertion order and `Array#sort` is stable, so equal counts stay in
the order they first appeared, with no extra bookkeeping.
Time O(n·m + d log d) for n messages of length m and d distinct signatures; space O(d).

## Why it matters
When an outage floods the logs, every line looks unique because of timestamps, user names and request IDs.
Normalizing then counting is how tools like Sentry and log dashboards group errors, and it lets an IT engineer
say "this is one bug hitting 3,000 users" instead of scrolling through 3,000 lines.

## Run it
```bash
node --test 'drills/2026-12-13-top-error-signatures/*.test.js'
```
