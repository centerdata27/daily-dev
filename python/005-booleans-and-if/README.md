# 005 · Booleans & if/elif/else — teach your script to make decisions

**Topic:** Booleans & if/elif/else · **Level:** Beginner · **Date:** 2026-12-25

## What you'll learn
- What `True` and `False` are, and how comparisons (`== != < > <= >=`) produce them
- Combining conditions with `and`, `or` and `not`, plus chained comparisons like `50 <= cpu <= 90`
- "Truthiness": why `0`, `""`, `None` and empty lists act like `False` in an `if`
- How `if` / `elif` / `else` picks exactly one branch, and why the order of checks matters
- The one-line form `x if condition else y`

## Key ideas
Python checks an `if`/`elif` chain from top to bottom and runs the **first** branch whose condition is
`True`; everything after it is skipped. That means the most specific (or most serious) case must come first:

```python
if percent_used >= 95:
    status = "CRITICAL"
elif percent_used >= 80:     # only reached when the check above was False
    status = "WARNING"
else:
    status = "OK"
```

If you swapped the first two checks, a 97% disk would stop at `>= 80` and only be called a "WARNING".

A comparison already *is* a bool, so you can return it directly instead of writing
`if ...: return True else: return False`:

```python
def is_business_hours(hour, weekday):
    return weekday < 5 and 9 <= hour < 17
```

Remember: `=` stores a value, `==` compares two values. Indentation (4 spaces) decides which lines belong to a branch.

## Try it yourself
1. Write `password_strength(pw)` that returns `"weak"` if it's shorter than 8 characters, `"ok"` if it's
   8 or more characters, and `"strong"` if it's 12 or more **and** not only letters (hint: `"abc".isalpha()` is `True`,
   `"abc1".isalpha()` is `False`). Add tests for each branch, including exactly 8 and exactly 12 characters.
2. Change `should_page` so `"high"` alerts also page at night (22:00–05:59) on weekends. Update the tests first,
   watch them fail, then make them pass.

## Why it matters
Monitoring thresholds, alert routing, on-call rules and "is this HTTP response OK?" checks are all
if/elif/else logic. Getting the order and the boundaries right (is 80% a warning or not?) is the difference
between a useful alert and a missed outage or a 3 AM false alarm.

## Run it
```bash
python3 python/005-booleans-and-if/lesson.py
python3 -m unittest discover -s python/005-booleans-and-if
```
