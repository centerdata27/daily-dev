# 006 · while loops — keep going until the job is done

**Topic:** while loops · **Level:** Beginner · **Date:** 2026-12-25

## What you'll learn
- How a `while` loop repeats code as long as its condition stays `True`
- Why every loop must change something, and how to spot (and stop) an infinite loop
- Leaving a loop early with `break`, and skipping a pass with `continue`
- Using `return` inside a loop to stop as soon as you have the answer
- Real retry patterns: exponential backoff and "wait until the server is up"

## Key ideas
Python checks the condition **before** each pass. If it's `True`, the indented body runs, then Python
jumps back up and checks again. When the condition becomes `False`, the loop ends and the code below it runs.

```python
delay = 1
while delay <= 30:      # checked before every pass
    print(f"retrying in {delay}s")
    delay *= 2          # 1, 2, 4, 8, 16, then 32 makes the condition False
```

If you forget the line that changes `delay`, the condition is `True` forever and the script hangs
(press **Ctrl+C** to stop it). That's why `backoff_delays` refuses `first=0`: `0 * 2` is still `0`.

`while True:` is a common pattern for "keep trying until something happens"; it's only safe when there is a
`break` (or `return`) inside that is guaranteed to run eventually.

Use `while` when you **don't know in advance** how many passes you need (retry until success, read until empty).
When you do know (every item in a list, numbers 1 to 10), the `for` loop in the next lesson is usually simpler.

## Try it yourself
1. Write `retries_needed(first, limit)` that returns how many delays `backoff_delays` would produce, using a
   `while` loop and a counter, **without** building a list. Test it against `len(backoff_delays(...))`.
2. Write `sum_digits(number)` that adds up the digits of a whole number (2026 -> 10) using `% 10` and `//= 10`
   in a `while` loop. Remember negative numbers and `0`.

## Why it matters
Retrying a flaky API call, polling a service until its health check passes, or waiting for a backup job to finish
are all `while` loops. Capping the number of attempts and growing the delay (exponential backoff) keeps a script
from hammering a struggling server or hanging forever.

## Run it
```bash
python3 python/006-while-loops/lesson.py
python3 -m unittest discover -s python/006-while-loops
```
