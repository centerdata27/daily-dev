# 001 · Intro to Python — your first script, from top to bottom

**Topic:** Python basics · **Level:** Beginner · **Date:** 2026-12-23

## What you'll learn
- How to run a Python file and print output
- Comments, variables, and the four basic types: `str`, `int`, `float`, `bool`
- Why indentation matters (Python uses spaces where JavaScript uses `{ }`)
- How to write a function and use an f-string
- What `if __name__ == "__main__":` is for

## Key ideas
Python runs a file line by line. You make a variable just by giving it a value, with no `let` or `const`.
Blocks of code are grouped by a colon and indentation (4 spaces), not curly braces.

```python
name = "Kevin"            # str
lessons_done = 1          # int

def greet(person: str) -> str:
    return f"Hello, {person}!"   # f-string: {} drops a value into the text

print(greet(name))        # Hello, Kevin!
```

`person: str` and `-> str` are type hints. They tell readers (and editors) what goes in and out, but Python
doesn't enforce them. `//` divides and drops the remainder, and `%` gives the remainder: `135 // 60` is `2`,
`135 % 60` is `15`.

The `if __name__ == "__main__":` block runs only when you run the file yourself, not when another file
(like the tests) imports it.

## Try it yourself
1. Change `name` in `lesson.py` to your own nickname and run the file again.
2. Write `seconds_to_minutes(seconds)` that turns `125` into `"2m 5s"`, using `//` and `%` like `minutes_to_hours`.

## Why it matters
Most IT automation starts as a small script like this: read a value, do a little math, print a clear result.
`minutes_to_hours` is the same idea you'd use to turn an outage duration from a monitoring tool into
something a manager can read at a glance.

## Run it
```bash
python3 python/001-intro-to-python/lesson.py
python3 -m unittest discover -s python/001-intro-to-python
```
