# 010 · Dictionaries — look things up by name, not by position

**Topic:** Dictionaries · **Level:** Beginner · **Date:** 2026-12-27

## What you'll learn
- How to build a dict of `key: value` pairs and read a value with `d[key]`
- Why `d.get(key, default)` is safer than `d[key]` when a key might be missing
- Adding, replacing and removing entries (`d[key] = ...`, `.pop()`, `in`)
- Looping over `.items()` to get each key and value together
- Counting things and merging configs with a dict

## Key ideas
A list finds things by position (`hosts[0]`). A dictionary finds things by a *key* you choose, which is
much closer to how we think about real data: "what is the IP of web01?"

```python
ips = {"web01": "10.0.0.5", "db01": "10.0.0.9"}
ips["web01"]                 # "10.0.0.5"
ips.get("mail01", "unknown") # "unknown" — no KeyError
ips["cache01"] = "10.0.0.12" # add a new pair

counts = {}
for status in ["ok", "fail", "ok"]:
    counts[status] = counts.get(status, 0) + 1   # {"ok": 2, "fail": 1}
```

Keys are unique: assigning to a key that already exists replaces its value. `in` checks keys, not values.
When you loop with `for key, value in d.items():`, each item is a `(key, value)` tuple that gets unpacked,
the same trick from lesson 009. Since Python 3.7, a dict remembers the order you inserted keys.

## Try it yourself
1. Write `status_summary(results)` that takes a list like `[("web01", "up"), ("db01", "down"), ("web02", "up")]`
   and returns `{"up": ["web01", "web02"], "down": ["db01"]}`.
2. Given `ports = {"ssh": 22, "http": 80, "https": 443}`, print only the services whose port is below 100.

## Why it matters
Configs, API responses (JSON), inventory files and environment variables are all key/value data. Once you
are comfortable with dicts, reading a JSON response or counting errors per host in a log becomes a few lines.

## Run it
```bash
python3 python/010-dictionaries/lesson.py
python3 -m unittest discover -s python/010-dictionaries
```
