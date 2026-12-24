# 003 · Strings & f-strings — slice text and build clean output

**Topic:** Strings & f-strings · **Level:** Beginner · **Date:** 2026-12-24

## What you'll learn
- How to write strings, escape characters like `\n` and `\\`, and join them with `+` and `*`
- Indexing (`host[0]`, `host[-1]`) and slicing (`host[:3]`, `host[4:]`)
- Building strings with f-strings: `f"{host} is {status}"`
- Format specs: decimals (`:.2f`), percent (`:.1%`), commas (`:,`) and alignment (`:<10`, `:^10`, `:>10`)
- That strings are immutable: every operation returns a new string

## Key ideas
Positions in a string start at 0, and negative positions count from the end. A slice `text[start:stop]`
includes `start` but stops *before* `stop`; leave either side out to mean "from the beginning" or "to the end".

```python
host = "web-01"
host[0]      # 'w'
host[-1]     # '1'
host[:3]     # 'web'
host[4:]     # '01'
```

An f-string runs the code inside `{}` and drops the result into the text. After a colon you can say how
it should look:

```python
cpu = 0.8734
f"CPU at {cpu:.1%}"           # 'CPU at 87.3%'
f"{1234567:,}"                # '1,234,567'
f"{'web-01':<12}|"            # 'web-01      |'  (padded to 12 characters)
f"{12.345:>8.1f} ms"          # '    12.3 ms'
```

Fixed widths are what make `format_row` print columns that line up, no matter how long each host name is.

## Try it yourself
1. Add a `uptime_line(host, days, hours)` function that returns text like `"web-01 up 3d 04h"` (hint: `{hours:02d}`
   pads a number with a leading zero), plus two tests for it.
2. Change `mask_secret` so it also keeps the first 3 characters visible, e.g. `"sk-*********5b4a"`. Update the tests.

## Why it matters
Most scripts an IT engineer writes end by printing something for a person: a status table, an alert subject,
a usage summary. Clean columns and sensible rounding make that output readable at a glance, and masking
secrets before they hit a log or a screen is a habit that prevents real leaks.

## Run it
```bash
python3 python/003-strings-and-f-strings/lesson.py
python3 -m unittest discover -s python/003-strings-and-f-strings
```
