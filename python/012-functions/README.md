# 012 · Functions — write it once, call it everywhere

**Topic:** Functions (parameters, defaults, return) · **Level:** Beginner · **Date:** 2026-12-28

## What you'll learn
- How to define a function with `def` and call it
- Parameters, type hints (`name: str -> str`) and docstrings
- Default values, and passing arguments by position or by keyword
- How `return` hands a value back, including early returns and returning two values as a tuple
- The difference between `print()` (shows text) and `return` (gives a value back)

## Key ideas
So far every lesson ran its code top to bottom once. A function packages a few lines under a name so you
can reuse them with different inputs:

```python
def disk_alert(host: str, used_percent: float, threshold: float = 90.0) -> str:
    """Return 'ALERT' or 'OK' for a host's disk usage."""
    status = "ALERT" if used_percent >= threshold else "OK"
    return f"{host}: {status} ({used_percent:.0f}% used)"

disk_alert("web01", 95)                 # uses the default threshold of 90
disk_alert("db01", 72, threshold=70)    # keyword argument overrides it
```

The code inside `def` doesn't run until you call the function. `return` ends the function immediately
and gives the value to whoever called it, so you can store it (`msg = disk_alert(...)`) or pass it on.
A function that never reaches a `return` gives back `None`. Checking the awkward case first and returning
early (a "guard clause", like `if not numbers: return 0.0`) keeps the main logic simple. To return two
things, return a tuple and unpack it: `low, high = min_max(times)`.

## Try it yourself
1. Write `to_gb(size_bytes, decimals=2)` that converts bytes to gigabytes and rounds to `decimals`
   places. Call it once with the default and once with `decimals=0`.
2. Write `uptime_status(minutes_down, total_minutes=43200)` that returns the uptime percentage. What
   should it do if `total_minutes` is 0?

## Why it matters
Scripts that check disks, parse logs or ping hosts quickly repeat the same steps for many machines.
Putting each step in a small, well-named function means you fix a bug in one place, can test each piece
on its own (that's what `test_lesson.py` does), and can reuse it in the next script.

## Run it
```bash
python3 python/012-functions/lesson.py
python3 -m unittest discover -s python/012-functions
```
