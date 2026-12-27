# 008 · Lists — one variable, many items, all in order

**Topic:** Lists · **Level:** Beginner · **Date:** 2026-12-26

## What you'll learn
- How to make a list and read items by index (`[0]` is first, `[-1]` is last)
- Changing a list in place with `append`, `insert`, `remove`, `pop` and `list[i] = ...`
- Slicing with `list[start:stop]` to get a new, smaller list
- Checking membership with `in` and the difference between `sorted(list)` and changing the original
- Building new lists inside a `for` loop

## Key ideas
A list keeps items in the order you put them in, and you can change it after it's created (it is
*mutable*). Positions start at 0, and negative positions count back from the end.

```python
ports = [22, 80, 443]
ports.append(8080)       # [22, 80, 443, 8080]
ports[0]                 # 22
ports[-1]                # 8080
ports[1:3]               # [80, 443]   (stop index is excluded, just like range)
443 in ports             # True
```

Watch out for which tools change the list and which make a new one. `append`, `remove` and `pop` change
the list itself, so `add_unique` modifies whatever list you pass in. `sorted(values)` and slicing give
you a **new** list and leave the original alone, which is why `top_n` is safe to call on your data.
An empty list `[]` counts as `False` in an `if`, which `average` uses to refuse to divide by zero.

## Try it yourself
1. Write `remove_all(items, value)` that returns a new list with **every** copy of `value` removed
   (remember: `list.remove` only removes the first match).
2. Write `last_n_lines(lines, n)` that returns the last `n` items of a list using a negative slice.
   What should happen when `n` is 0?

## Why it matters
Almost every script you write at work collects things into a list: hostnames from an inventory, lines from
a log, response times from a health check. Being able to sort, slice and split those lists is how you
answer questions like "what were the 3 slowest requests?" or "which status codes were errors?".

## Run it
```bash
python3 python/008-lists/lesson.py
python3 -m unittest discover -s python/008-lists
```
