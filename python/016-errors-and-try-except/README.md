# 016 · Errors & try/except — keep your scripts running when input goes wrong

**Topic:** Errors & try/except · **Level:** Beginner · **Date:** 2026-12-30

## What you'll learn
- What an exception is and how to read the error name (`ValueError`, `KeyError`, `ZeroDivisionError`…)
- How to catch a specific error with `try/except` and fall back to a safe value
- What `else` and `finally` add to a `try` block
- How to `raise` your own error with a clear message when input is bad

## Key ideas
When Python hits something it can't do, it *raises* an exception. Unhandled, it stops the script.
With `try/except`, you wrap the risky line and say what to do if a particular error happens.

```python
try:
    port = int(user_text)
except ValueError as err:   # only catches this kind of error
    print("Not a number:", err)
    port = 80
else:
    print("Parsed fine")      # runs only when there was no error
finally:
    print("Always runs")      # cleanup goes here
```

Catch the **specific** error you expect. A bare `except:` hides every problem, typos included,
and makes bugs hard to find. And when *your* function gets input it can't accept, `raise`
an error with a message that tells the caller exactly what was wrong:
`raise ValueError("timeout must be positive, got -5")`.

## Try it yourself
1. Write `get_item(items, index)` that returns `items[index]`, or the text `"no item"` when the
   index is out of range (hint: which error does a bad list index raise?).
2. Write `parse_percent(text)` that turns `"85%"` into `85`, and raises a `ValueError` with a clear
   message when the number is above 100.

## Why it matters
Real IT input is messy: a CSV with a blank cell, a config missing a key, a server that reports zero
total requests. Good error handling lets a monitoring or cleanup script skip the bad record, log a
clear reason, and keep going instead of dying halfway through at 3 AM.

## Run it
```bash
python3 python/016-errors-and-try-except/lesson.py
python3 -m unittest discover -s python/016-errors-and-try-except
```
