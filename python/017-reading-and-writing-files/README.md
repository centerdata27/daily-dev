# 017 · Reading & writing files — let your scripts remember things

**Topic:** Reading & writing files · **Level:** Beginner · **Date:** 2026-12-31

## What you'll learn
- How to open a file safely with `with open(...)` so it always gets closed
- The three everyday modes: `"r"` read, `"w"` write (wipes the file!), `"a"` append
- How to loop over a file line by line and clean each line with `.strip()`
- Why you should always pass `encoding="utf-8"`
- How to handle a missing file with `FileNotFoundError` (building on lesson 016)

## Key ideas
`open()` hands you a file object. Putting it in a `with` block means Python closes the file
when the block ends, even if your code crashes inside it.

```python
# write: creates the file, or replaces everything in it
with open("hosts.txt", "w", encoding="utf-8") as f:
    f.write("web01\n")          # write() doesn't add the newline for you

# append: adds to the end, perfect for logs
with open("app.log", "a", encoding="utf-8") as f:
    f.write("INFO started\n")

# read line by line: each line still ends with "\n"
with open("hosts.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

Looping over the file reads one line at a time, so it works even on a huge log. `f.read()`
gives you the whole file as one string, which is fine for small files. Be careful with `"w"`:
opening an existing file in write mode empties it before you write a single character.

## Try it yourself
1. Write `copy_upper(src, dst)` that reads every line from `src` and writes it in UPPERCASE to `dst`.
2. Write `last_lines(path, n)` that returns the last `n` non-blank lines of a file, like a tiny
   `tail` command. What should it return when the file has fewer than `n` lines?

## Why it matters
Most IT automation is files in, files out: a list of hostnames to ping, a config to validate, a
log to scan for errors, a report to save for your manager. Knowing the difference between write
and append is the difference between keeping your log history and wiping it by accident.

## Run it
```bash
python3 python/017-reading-and-writing-files/lesson.py
python3 -m unittest discover -s python/017-reading-and-writing-files
```
