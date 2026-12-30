# 015 · List comprehensions — build, filter and transform lists in one readable line

**Topic:** List comprehensions · **Level:** Beginner · **Date:** 2026-12-30

## What you'll learn
- The shape `[expression for item in iterable if condition]` and how to read it out loud
- How a comprehension replaces the "empty list + for loop + append" pattern
- The difference between a filtering `if` (at the end) and a value-picking `if/else` (before the `for`)
- Dict `{k: v for ...}` and set `{x for ...}` comprehensions
- Flattening a list of lists with two `for` parts

## Key ideas
A list comprehension is a for loop that builds a list, folded into one expression. It always makes a
**new** list and leaves the original alone.

```python
ports = [22, 80, 443, 8080]

[p * 2 for p in ports]                        # transform: [44, 160, 886, 16160]
[p for p in ports if p > 100]                 # filter:    [443, 8080]
["high" if p > 1024 else "low" for p in ports]  # pick a value for every item

{p: p > 1024 for p in ports}                  # dict comprehension
[x for row in [[1, 2], [3]] for x in row]     # flatten: [1, 2, 3]
```

Where the `if` sits matters. At the **end**, it decides whether an item is kept. **Before** the `for`,
as `a if cond else b`, every item is kept but you choose what to put in. With two `for` parts, the
order is the same as nested loops: outer first, inner second.

Rule of thumb: if a comprehension no longer fits comfortably on one line, or needs more than one
condition and two loops, go back to a normal for loop. Readable beats clever.

## Try it yourself
1. Write `ports_from_lines(lines)` that takes lines like `"web01:443"` and returns a list of the port
   numbers as ints. Skip any line without a `:`.
2. Given `users = {"kevin": "admin", "ana": "viewer", "raj": "admin"}`, write one comprehension that
   returns a sorted list of just the admins.

## Why it matters
IT scripts constantly turn one list into another: hostnames from an inventory, mounts over a disk
threshold, failed jobs from a status report, IPs from log lines. Comprehensions make those
"filter and reshape" steps short and easy to review, and you'll see them in almost every Python codebase.

## Run it
```bash
python3 python/015-list-comprehensions/lesson.py
python3 -m unittest discover -s python/015-list-comprehensions
```
