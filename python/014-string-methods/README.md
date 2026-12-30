# 014 · String methods — clean, check, split and join text like a pro

**Topic:** String methods · **Level:** Beginner · **Date:** 2026-12-29

## What you'll learn
- What a method is and how to call one with a dot: `"text".upper()`
- Why strings never change in place, so you always save the result (`s = s.strip()`)
- Cleaning with `strip()`, `lower()`, `upper()`, `rstrip()` and chaining them together
- Checking text with `startswith()`, `endswith()`, `isdigit()` and `in`
- Breaking text apart with `split()` / `partition()` and gluing it back with `join()`

## Key ideas
A string comes with built-in tools called **methods**. Because strings are immutable, a method never
edits the original; it hands you a new string. That's why you can chain them left to right:

```python
raw = "  Web01.Example.COM.\n"
host = raw.strip().lower().rstrip(".")   # 'web01.example.com'

"10.0.0.5".split(".")          # ['10', '0', '0', '5']
"-".join(["2026", "12", "29"]) # '2026-12-29'  (join is called on the glue string)

key, sep, value = "port=443".partition("=")   # ('port', '=', '443')
```

`split()` with no argument splits on any run of spaces, tabs or newlines, which is perfect for log lines.
`partition()` splits only at the first match and tells you whether it found one (`sep` is `""` if not).
Inside f-strings you can also align columns: `f"{name:<8}"` pads left-aligned, `^` centers, `>` right-aligns.

## Try it yourself
1. Write `mask_email(email)` that turns `"kevin@example.com"` into `"k****@example.com"` (keep the
   first letter and the domain). What should happen if there's no `@`?
2. Write `extract_status(line)` that pulls the HTTP status code out of a web log line like
   `'10.0.0.5 - - "GET /index.html" 404 512'`. Hint: `split()` and look near the end of the list.

## Why it matters
Most IT data arrives as text: log files, config files, command output, CSV exports, ticket fields.
Hostnames come in with stray spaces and mixed case, configs use `key=value` pairs, and logs start with
a level word. A few string methods turn that messy text into clean values your scripts can compare and act on.

## Run it
```bash
python3 python/014-string-methods/lesson.py
python3 -m unittest discover -s python/014-string-methods
```
