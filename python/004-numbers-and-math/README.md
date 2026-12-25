# 004 · Numbers & Math Operators — do the math your scripts keep needing

**Topic:** Numbers & math operators · **Level:** Beginner · **Date:** 2026-12-24

## What you'll learn
- The difference between `int` (whole numbers) and `float` (decimals)
- All the math operators: `+ - * / // % **`, plus `divmod()`
- Why `/` always gives a float, while `//` and `%` split a division into "how many" and "what's left"
- Why `0.1 + 0.2` isn't exactly `0.3`, and how `round()` helps (including its round-half-to-even quirk)
- Converting text to numbers with `int()` and `float()`, and using `abs()`, `min()`, `max()`

## Key ideas
`/` is "true" division and always returns a float. `//` is floor division: it keeps only the whole part.
`%` gives the remainder. Together they break any amount into units, which is exactly how you turn
seconds into hours, minutes and seconds:

```python
7509 // 3600          # 2     whole hours
7509 % 3600           # 309   seconds left over
divmod(309, 60)       # (5, 9) -> 5 minutes, 9 seconds
```

To round a division **up** with whole numbers (how many racks, boxes or pages you need), add
`divisor - 1` before floor-dividing:

```python
(42 + 16 - 1) // 16   # 3 racks for 42 servers at 16 per rack
```

Floats are stored in binary, so some decimals can only be approximated: `0.1 + 0.2` gives
`0.30000000000000004`. Round before you show or compare results, e.g. `round(value, 2)`.

## Try it yourself
1. Write `percent_free(used_gb, total_gb)` that returns the free space as a percentage rounded to 1 decimal
   (100 GB disk with 45.5 GB used -> `54.5`), and test it, including a disk that is completely full.
2. Add a `days` part to `format_duration` so `90061` becomes `"1d 01h 01m 01s"`. Update the tests.

## Why it matters
SLA budgets, disk and bandwidth units, job runtimes and capacity planning are all small arithmetic
problems. Knowing that `//` rounds down, that `/` returns a float and that floats drift slightly keeps
your reports and alerts from being off by one rack or a few minutes of downtime.

## Run it
```bash
python3 python/004-numbers-and-math/lesson.py
python3 -m unittest discover -s python/004-numbers-and-math
```
