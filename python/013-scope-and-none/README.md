# 013 · Scope & None — where variables live, and how to say "nothing here"

**Topic:** Scope & None · **Level:** Beginner · **Date:** 2026-12-29

## What you'll learn
- The difference between local variables (inside a function) and global ones (top of the file)
- Why a local variable with the same name as a global doesn't change the global
- What the `global` keyword does, and why returning a value is usually the better habit
- What `None` is, why functions without `return` give it back, and how to check it with `is None`
- How to use `None` as a safe default instead of a list (the mutable-default trap)

## Key ideas
A name created inside a function is **local**: it is born when the function runs and disappears when it
returns. Names at the top of the file are **global** and can be read from any function. Assigning to a
name inside a function creates a new local, even if a global has the same name, unless you write
`global name` first. Most of the time it's cleaner to pass values in and `return` the result.

`None` means "no value". Use it on purpose to signal "not found", and test it with `is`:

```python
def find_ip(hosts: dict[str, str], name: str) -> str | None:
    return hosts.get(name)          # None when the host is missing

ip = find_ip({"web01": "10.0.0.5"}, "mail01")
if ip is None:
    print("unknown host")
```

`str | None` in the type hint says "a string, or None". `None` also makes a safe default: write
`tags: list[str] | None = None` and create the list inside the function. A default like `tags=[]` is
made only once, so every call would quietly share and grow the same list.

## Try it yourself
1. Write `find_port(services, name)` that returns the port number for a service from a dict like
   `{"ssh": 22, "https": 443}`, or `None` if it's missing. Then print `"closed"` when the result is
   `None`. Why is `if port is None:` safer than `if not port:` here? (Hint: think about port `0`.)
2. Try writing `def add_tag(tag, tags=[])`, call it three times without passing `tags`, and print the
   result each time. Explain what you see.

## Why it matters
Lookups that can fail are everywhere in IT scripts: a hostname missing from inventory, a config key
that isn't set, a user not found in a directory. Returning `None` and checking for it explicitly keeps
those scripts from crashing or silently using wrong data, and keeping variables local means one function
can't accidentally break another.

## Run it
```bash
python3 python/013-scope-and-none/lesson.py
python3 -m unittest discover -s python/013-scope-and-none
```
