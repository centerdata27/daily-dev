# 019 · Sorting with key= and lambda — put any list in exactly the order you need

**Topic:** Sorting with key= and lambda · **Level:** Beginner · **Date:** 2027-01-01

## What you'll learn
- The difference between `sorted(items)` (new list) and `items.sort()` (changes the list)
- How `reverse=True` flips the order
- How `key=` lets you sort by something computed from each item (length, lowercase, a dict field)
- How to write a `lambda`, a tiny nameless function, right inside the `sorted()` call
- How a key that returns a tuple gives you "sort by this, then by that"

## Key ideas
Python can already compare numbers and strings. `key=` tells it *what* to compare: it calls your
function once per item and sorts by the results, while still returning the original items.

```python
servers = [{"name": "web01", "disk": 71}, {"name": "db01", "disk": 93}]

sorted(servers, key=lambda s: s["disk"], reverse=True)   # fullest disk first
sorted(["web01", "DB01", "app"], key=str.lower)          # ignore upper/lower case
sorted(tickets, key=lambda t: (t[1], -t[2]))             # priority, then oldest
```

`lambda s: s["disk"]` is the same as writing `def f(s): return s["disk"]`, just without a name.
Use it for short one-liners; if it needs more than one expression, write a normal `def`.

Watch out for text sorting: `"1.10"` comes before `"1.9"` because `"1"` < `"9"`, character by
character. Turning each part into an `int` tuple, `(1, 10)` vs `(1, 9)`, fixes it. Also note that
Python's sort is *stable*: items with equal keys keep their original order.

## Try it yourself
1. Given `logins = [("kevin", "2026-12-30"), ("ana", "2027-01-01"), ("li", "2026-11-02")]`,
   sort them so the most recent login comes first.
2. Write `longest_hostname(names)` using `max(names, key=len)`. (Yes, `max` and `min` take
   `key=` too!) What does it return when two names tie?

## Why it matters
IT work is full of "show me the worst first" lists: fullest disks, slowest endpoints, oldest
high-priority tickets, or package versions in the right order before an upgrade. One `sorted()`
call with a good key replaces a lot of manual spreadsheet sorting.

## Run it
```bash
python3 python/019-sorting-with-key-and-lambda/lesson.py
python3 -m unittest discover -s python/019-sorting-with-key-and-lambda
```
