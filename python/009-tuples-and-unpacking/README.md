# 009 · Tuples & unpacking — fixed groups of values, pulled apart in one line

**Topic:** Tuples & unpacking · **Level:** Beginner · **Date:** 2026-12-27

## What you'll learn
- How to make a tuple, including the 1-item tuple `("x",)` that needs a trailing comma
- Why tuples are *immutable* and when that is a good thing
- Unpacking a tuple into separate variables, and swapping two values with `a, b = b, a`
- Star unpacking with `first, *rest = items`
- Returning several values from a function (it is really one tuple)

## Key ideas
A tuple is an ordered group of values, like a list, but once it is made it can't be changed. That makes
it a good fit for things that belong together and shouldn't drift apart, like a host and its port.

```python
endpoint = ("web01", 443)
host, port = endpoint          # unpacking: host = "web01", port = 443
first, *rest = [10, 20, 30]    # first = 10, rest = [20, 30]

def min_max(values):
    return min(values), max(values)   # "a, b" builds a tuple

low, high = min_max([120, 85, 430])   # unpack the result straight away
```

Unpacking needs exactly one variable per item, or Python raises a `ValueError` ("too many values to
unpack"). `parse_endpoint` relies on that idea: it checks there is exactly one `:` before unpacking the
two halves of `"host:port"`. A starred name (`*rest`) soaks up any leftovers and always gives you a list,
even an empty one.

## Try it yourself
1. Write `parse_version(text)` that turns `"3.12.1"` into the tuple `(3, 12, 1)` of ints. What should
   happen with `"3.12"`?
2. Given `pairs = [("web01", 120), ("db01", 340)]`, loop with `for host, ms in pairs:` and print only the
   hosts slower than 200 ms.

## Why it matters
Engineering data is full of small fixed groups: `(host, port)`, `(timestamp, status)`, `(min, max)`.
Tuples keep those values together safely, and unpacking makes scripts that parse configs, logs and
inventory files short and easy to read.

## Run it
```bash
python3 python/009-tuples-and-unpacking/lesson.py
python3 -m unittest discover -s python/009-tuples-and-unpacking
```
