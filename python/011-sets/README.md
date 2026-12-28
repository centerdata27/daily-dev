# 011 · Sets — keep only the unique things, then compare groups

**Topic:** Sets · **Level:** Beginner · **Date:** 2026-12-28

## What you'll learn
- How to make a set with `{...}` or `set(...)`, and why `{}` is a dict, not a set
- How sets drop duplicates automatically
- Adding and removing items with `.add()`, `.discard()` and `.remove()`
- Set math: `&` (in both), `|` (in either), `-` (in one but not the other), `^` (in exactly one)
- Why you call `sorted()` on a set when you need a predictable order

## Key ideas
A set is like a list that refuses to hold the same thing twice and doesn't care about order. That makes
two jobs easy: removing duplicates, and comparing two groups of things.

```python
expected = {"web01", "web02", "db01"}
running  = {"web01", "db01", "test99"}

expected - running   # {"web02"}  -> should be up but isn't
running - expected   # {"test99"} -> running but nobody expected it
expected & running   # {"web01", "db01"}

len(set(logins)) != len(logins)   # True if any login appears twice
```

Checking `"db01" in my_set` is very fast, even with millions of items, because a set works like the keys
of a dict (lesson 010) with no values. That also means items must be unchangeable: strings, numbers and
tuples are fine, but a list can't go inside a set. Sets have no positions, so `my_set[0]` is an error.

## Try it yourself
1. Write `new_users(yesterday, today)` that takes two lists of usernames and returns a sorted list of
   people who logged in today but not yesterday.
2. Given two lists of installed packages from two servers, print the packages that are on exactly one
   of them (hint: `^`).

## Why it matters
"Which servers are missing from monitoring?", "which ports are open that shouldn't be?", "which users
have access but aren't in the HR list?" are all set differences. Audits and drift checks often come down
to one `-` between two sets.

## Run it
```bash
python3 python/011-sets/lesson.py
python3 -m unittest discover -s python/011-sets
```
