# Longest Healthy Stretch — the longest run of uptime checks you can survive with at most k failures

**Topic:** Two pointers / sliding window · **Difficulty:** medium · **Date:** 2026-12-12

## Problem
A monitor pings a service once per interval and records `true` (passed) or `false` (failed). Write
`longestHealthyStretch(checks, maxFailures = 0)` that returns the longest block of consecutive checks containing
no more than `maxFailures` failures, as `{ length, start, end }` with inclusive indexes. If two blocks tie, return the
earlier one. An empty result is `{ length: 0, start: -1, end: -1 }`. Reject a non-array, non-boolean entries, and a
budget that isn't a non-negative integer.

## Approach
Keep two pointers, `left` and `right`, that mark a window, plus a count of failures inside it. Advance `right` one
check at a time; if the new check failed, bump the count. While the count is over budget, slide `left` forward,
dropping a failure each time `left` passes one. After that the window is valid, so compare its size to the best so far
(strictly greater, so ties keep the earliest). Every index joins the window once and leaves at most once, which makes
it linear instead of trying every start/end pair (O(n²)).
Time O(n), space O(1).

## Why it matters
"What's our longest stable streak if we forgive one flaky probe?" is a real question when you're judging whether a
service is healthy or a monitor is just noisy. The same window-with-a-budget pattern shows up in rate limiting, finding
the busiest stretch of a log, and any "longest run where X stays under a limit" report.

## Run it
```bash
node --test 'drills/2026-12-12-longest-healthy-stretch/*.test.js'
```
