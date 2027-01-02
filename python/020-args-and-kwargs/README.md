# 020 · \*args & \*\*kwargs — write one function that takes as many arguments as you throw at it

**Topic:** \*args & \*\*kwargs · **Level:** Beginner · **Date:** 2027-01-01

## What you'll learn
- How `*args` gathers any number of positional arguments into a **tuple**
- How `**kwargs` gathers any number of `name=value` arguments into a **dict**
- The order parameters must go in: normal, `*args`, keyword-only, `**kwargs`
- Why a parameter placed after `*args` can only be passed by name
- How `*` and `**` work in reverse to *unpack* a list or dict into a function call

## Key ideas
A star in the `def` line means "collect the leftovers". One star collects positional values,
two stars collect named ones. The names `args` and `kwargs` are only a habit; pick clearer ones.

```python
def average_latency(*samples):      # samples is a tuple
    return sum(samples) / len(samples) if samples else 0.0

def build_tags(**tags):             # tags is a dict
    return ",".join(f"{k}={v}" for k, v in sorted(tags.items()))

average_latency(12, 15, 9)          # samples = (12, 15, 9)
build_tags(role="web", env="prod")  # tags = {"role": "web", "env": "prod"}
```

In a **call**, the stars do the opposite and spread things out:

```python
pings = [20, 22, 24]
average_latency(*pings)             # same as average_latency(20, 22, 24)
build_tags(**{"team": "it"})        # same as build_tags(team="it")
```

You already use this: `print("a", "b", "c", sep="-")` works because `print` takes `*args`, and
`sep` comes after it, so it must be given by name.

## Try it yourself
1. Write `max_cpu(*readings)` that returns the highest reading, or `None` if there are none.
2. Write `make_user(username, **extra)` that returns a dict with `"username"` plus every extra
   field, then call it with a dict you unpack: `make_user("kevin", **{"dept": "IT", "shell": "bash"})`.

## Why it matters
Logging helpers, config loaders and wrapper functions rarely know ahead of time how many values
or options they'll get. `*args`/`**kwargs` let one small helper handle them all, and you'll see
them everywhere in libraries and in decorators (lesson 032).

## Run it
```bash
python3 python/020-args-and-kwargs/lesson.py
python3 -m unittest discover -s python/020-args-and-kwargs
```
