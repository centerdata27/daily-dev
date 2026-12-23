# 002 · Variables & Data Types — text in, the right type out

**Topic:** Variables & data types · **Level:** Beginner · **Date:** 2026-12-23

## What you'll learn
- That a variable is just a name, and can point to a value of any type
- How to convert between types with `int()`, `float()`, `str()` and `bool()`
- What `None` is and how to check for it with `is None`
- Truthiness: which values count as `False` in an `if`
- Why `bool("false")` is `True`, and how to read yes/no settings safely

## Key ideas
Anything a script reads from outside (a config file, a CSV, a command-line argument) comes in as a `str`.
Before you can do math with it or compare it, you convert it:

```python
port = "8080"          # str
port = int(port)       # int: now port + 1 works
int(" 22 ")            # 22: spaces around the number are fine
int("abc")             # ValueError: not a number
```

In an `if`, Python treats `0`, `0.0`, `""`, `[]`, `None` and `False` as false. Almost everything else is
true, including the text `"0"` and `"False"`. That's why `bool("false")` gives `True`, and why
`parse_bool` compares the actual words instead of calling `bool()` on them.

`None` means "no value". Check for it with `x is None`, not `x == None`.

## Try it yourself
1. Add `"enabled"` and `"disabled"` as accepted words in `parse_bool`, and write a test for each.
2. Write `parse_percent(text)` that turns `"85%"` into the float `0.85` (hint: cut off the last character
   with `text[:-1]`).

## Why it matters
Config files, environment variables and CSV exports are all text. A lot of real bugs come from a setting like
`DEBUG=false` being treated as on, or a port being compared as text, so converting and checking types at the
edge of a script is a habit worth having from day one.

## Run it
```bash
python3 python/002-variables-and-types/lesson.py
python3 -m unittest discover -s python/002-variables-and-types
```
