"""Lesson 020: *args and **kwargs - functions that take "any number" of arguments.

Run me:  python3 python/020-args-and-kwargs/lesson.py
"""

# 1) *args collects extra POSITIONAL arguments into a tuple.
#    The name "args" is just a habit; the * is what matters.
def average_latency(*samples: float) -> float:
    """Return the average of any number of latency samples (ms). 0.0 if none given."""
    # samples is a tuple, e.g. (12.0, 15.5, 9.0)
    if not samples:
        return 0.0
    return round(sum(samples) / len(samples), 2)


# 2) **kwargs collects extra KEYWORD arguments (name=value) into a dict.
def build_tags(**tags: str) -> str:
    """Turn keyword arguments into a sorted 'key=value' string, e.g. 'env=prod,role=web'."""
    # tags is a dict, e.g. {"role": "web", "env": "prod"}
    return ",".join(f"{key}={value}" for key, value in sorted(tags.items()))


# 3) Mixing them. The order in the def line is always:
#    normal params, *args, keyword-only params, **kwargs
def log_line(level: str, *parts: object, sep: str = " ", **fields: object) -> str:
    """Build a log line: LEVEL, then the parts joined by sep, then any key=value fields.

    `sep` comes after *parts, so it can ONLY be passed by name (sep="-").
    """
    text = sep.join(str(p) for p in parts)
    line = f"[{level.upper()}] {text}".rstrip()
    if fields:
        extras = " ".join(f"{k}={v}" for k, v in fields.items())
        line = f"{line} | {extras}"
    return line


# 4) The * and ** also work the OTHER way: they UNPACK a list/dict into a call.
def merge_config(*configs: dict, **overrides: object) -> dict:
    """Merge dicts left to right (later ones win), then apply keyword overrides last."""
    result: dict = {}
    for config in configs:
        result.update(config)
    result.update(overrides)
    return result


if __name__ == "__main__":
    print("== *args: any number of positional values ==")
    print(average_latency(12, 15.5, 9))      # 12.17
    print(average_latency())                  # 0.0

    pings = [20, 22, 24]
    print(average_latency(*pings))            # * unpacks the list -> 22.0

    print("\n== **kwargs: any number of name=value pairs ==")
    print(build_tags(role="web", env="prod"))  # env=prod,role=web

    labels = {"team": "it", "site": "bk"}
    print(build_tags(**labels))               # ** unpacks the dict

    print("\n== mixing them ==")
    print(log_line("warn", "disk", "at", "91%", host="web01", mount="/var"))
    print(log_line("info", "backup", "done", sep="-"))

    print("\n== merging configs ==")
    defaults = {"port": 22, "timeout": 30}
    site = {"timeout": 60}
    print(merge_config(defaults, site, user="kevin"))
