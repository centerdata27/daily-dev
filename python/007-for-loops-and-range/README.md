# 007 · for loops & range — do it once for every item

**Topic:** for loops & range · **Level:** Beginner · **Date:** 2026-12-26

## What you'll learn
- How a `for` loop walks through a string or list one item at a time
- The three forms of `range()`: `range(stop)`, `range(start, stop)`, `range(start, stop, step)`
- Why `range` stops **before** the end number (and the `+ 1` trick to include it)
- Getting the position and the item together with `enumerate()`
- Choosing between `for` (known items) and `while` (unknown number of passes)

## Key ideas
A `for` loop hands you each item in turn. You don't create or update a counter; Python does that, so you
can't accidentally write an infinite loop the way you can with `while`.

```python
for host in range(10, 13):          # 10, 11, 12  (13 is NOT included)
    print(f"192.168.1.{host}")

for line, code in enumerate([200, 404], start=1):
    print(line, code)               # 1 200, then 2 404
```

`range(start, stop)` includes `start` but stops just before `stop`. So "1 to 5 inclusive" is
`range(1, 6)`, which is why `sum_between` and `host_ips` use `stop + 1`. A negative step counts down:
`range(5, 0, -1)` gives 5, 4, 3, 2, 1. If the range is empty (like `range(9, 3)`), the loop body
simply never runs.

`break`, `continue` and `return` work inside `for` loops exactly as they did in `while` loops.
`first_error_line` uses `return` to stop at the first match instead of checking the rest of the log.

## Try it yourself
1. Write `even_ports(start, stop)` that returns every even port number from `start` to `stop` inclusive,
   using the **step** argument of `range` instead of an `if`.
2. Write `count_vowels(text)` that loops over a string and counts how many characters are in `"aeiou"`
   (hint: `char in "aeiou"` is a boolean). Make it work for uppercase letters too.

## Why it matters
Scripts in IT spend most of their time looping: over every line of a log, every host in a subnet, every
user in an export. `for` with `range()` is how you scan IP blocks or port ranges, and `enumerate()` gives
you line numbers for error reports ("first failure on line 3").

## Run it
```bash
python3 python/007-for-loops-and-range/lesson.py
python3 -m unittest discover -s python/007-for-loops-and-range
```
