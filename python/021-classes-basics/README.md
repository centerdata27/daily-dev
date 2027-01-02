# 021 · Classes basics — make your own data type that knows how to do things

**Topic:** Classes basics · **Level:** Beginner · **Date:** 2027-01-02

## What you'll learn
- What a **class** (blueprint) and an **instance** (one object built from it) are
- How `__init__` and `self` set up each object's own attributes
- How to write **methods** that read and change an object's data
- The difference between a **class attribute** (shared) and an **instance attribute** (per object)
- How `__repr__` makes objects readable when you print them

## Key ideas
Up to now you've kept related data in dicts and passed them to separate functions. A class puts
the data and the functions that work on it in one place.

```python
class Server:
    default_port = 22                  # shared by every Server

    def __init__(self, name, cores=2): # runs on Server("web01")
        self.name = name               # self = the object being created
        self.cores = cores
        self.is_up = True

    def mark_down(self):               # a method: a function that gets self
        self.is_up = False

web = Server("web01")
db = Server("db01", cores=8)
db.mark_down()                         # Python passes db as self for you
print(web.is_up, db.is_up)             # True False
```

Each call to `Server(...)` makes a brand-new object with its own attributes, so changing `db`
never touches `web`. Create mutable things like lists inside `__init__` (`self.incidents = []`)
so every object gets its own.

## Try it yourself
1. Add a `uptime_label()` method that returns `"healthy"` if the server is up with no incidents,
   `"recovered"` if it's up but has incidents, and `"down"` otherwise.
2. Write a `User` class with `username` and a `groups` list, plus an `add_group(name)` method that
   ignores duplicates. Print two users to check they don't share groups.

## Why it matters
Real tools model things like servers, tickets, users and devices. Classes keep each thing's data
and rules together, so a script that tracks 200 servers stays as easy to read as one that tracks
two. Most Python libraries you'll use hand you objects built this way.

## Run it
```bash
python3 python/021-classes-basics/lesson.py
python3 -m unittest discover -s python/021-classes-basics
```
