# 018 · Modules & imports — stop rewriting code that already exists

**Topic:** Modules & imports · **Level:** Beginner · **Date:** 2026-12-31

## What you'll learn
- What a module is (spoiler: any `.py` file, including yours)
- The import styles: `import math`, `from random import Random`, `import statistics as stats`
- How to import a module by name at run time with `importlib`, and handle a missing one
- What `if __name__ == "__main__":` really does, and why tests depend on it

## Key ideas
Python comes with a big standard library. Instead of writing your own rounding or median code,
you import it:

```python
import math                    # use with the prefix: math.ceil(2.1) -> 3
from random import Random      # take one name: Random(7).choice([...])
import statistics as stats     # nickname: stats.median([12, 480, 14]) -> 14
```

`import math` keeps the `math.` prefix, which makes it obvious where a function came from.
`from ... import ...` is shorter but can clash with your own names, so use it for a few
well-known names. Put all imports at the top of the file.

Your own files work the same way. `test_lesson.py` does `from lesson import median_latency`
because `lesson.py` sits in the same folder. When Python imports a file it runs the whole thing
once, and sets that file's `__name__` to its module name (`"lesson"`). Only when you run the file
directly is `__name__` equal to `"__main__"`, so the demo at the bottom runs then and stays
quiet during tests.

## Try it yourself
1. Write `hypotenuse(a, b)` using `math.sqrt` (or look up `math.hypot` and compare).
2. Create a file `helpers.py` next to `lesson.py` with a function `shout(text)`, then import it
   in a new script with `from helpers import shout`. What happens if you add a `print()` at the
   top of `helpers.py` and import it?

## Why it matters
Real IT scripts lean on modules for everything: `os` and `pathlib` for files, `json` and `csv`
for data, `datetime` for timestamps. Checking that a module exists before using it (like
`module_has`) lets one script run on servers that don't all have the same setup.

## Run it
```bash
python3 python/018-modules-and-imports/lesson.py
python3 -m unittest discover -s python/018-modules-and-imports
```
