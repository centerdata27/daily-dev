"""Lesson 010 · Dictionaries

Run this file:   python3 python/010-dictionaries/lesson.py

A dictionary (dict) stores KEY -> VALUE pairs, written with curly brackets:
{"web01": "10.0.0.5"}. You look a value up by its key instead of by a
position number. Keys must be unique and unchangeable (str, int, tuple...).
"""

# --- 1. Making a dict and reading from it. ---
ips = {"web01": "10.0.0.5", "db01": "10.0.0.9"}
web_ip = ips["web01"]               # "10.0.0.5"
# ips["mail01"] would raise a KeyError because that key doesn't exist.
mail_ip = ips.get("mail01")         # .get() returns None instead of crashing
mail_ip_or = ips.get("mail01", "unknown")   # ...or a default you choose

# --- 2. Adding, changing and removing. ---
ips["cache01"] = "10.0.0.12"        # new key -> added
ips["db01"] = "10.0.0.10"           # existing key -> value replaced
removed = ips.pop("cache01")        # remove a key and get its value back
has_web = "web01" in ips            # "in" checks KEYS: True

# --- 3. Looping: keys, values, or both at once with .items(). ---
lines = []
for host, ip in ips.items():        # each item is a (key, value) tuple
    lines.append(f"{host} -> {ip}")
host_names = list(ips.keys())       # ["web01", "db01"]
addresses = list(ips.values())      # ["10.0.0.5", "10.0.0.10"]

# --- 4. Values can be anything, even lists or other dicts. ---
server = {"name": "web01", "ports": [80, 443], "tags": {"env": "prod"}}
env = server["tags"]["env"]         # "prod" (look up step by step)


def count_words(words: list[str]) -> dict[str, int]:
    """Count how many times each word appears, e.g. ["a", "b", "a"] -> {"a": 2, "b": 1}."""
    counts: dict[str, int] = {}
    for word in words:
        counts[word] = counts.get(word, 0) + 1   # start at 0 the first time
    return counts


def lookup_port(services: dict[str, int], name: str, default: int = -1) -> int:
    """Return the port for a service name, or `default` if the name is missing."""
    return services.get(name, default)


def invert(mapping: dict[str, str]) -> dict[str, str]:
    """Swap keys and values: {"web01": "10.0.0.5"} -> {"10.0.0.5": "web01"}.

    Raises ValueError if two keys share a value (the result would lose one).
    """
    flipped: dict[str, str] = {}
    for key, value in mapping.items():
        if value in flipped:
            raise ValueError(f"duplicate value {value!r}")
        flipped[value] = key
    return flipped


def merge_config(defaults: dict[str, str], overrides: dict[str, str]) -> dict[str, str]:
    """Return a NEW dict: defaults first, then overrides win. Inputs are not changed."""
    merged = dict(defaults)         # copy, so we don't modify the caller's dict
    merged.update(overrides)        # keys in overrides replace or add
    return merged


if __name__ == "__main__":
    print("web_ip:", web_ip, "| mail_ip:", mail_ip, "| with default:", mail_ip_or)
    print("removed:", removed, "| has web01?", has_web)
    print("\n".join(lines))
    print("keys:", host_names, "| values:", addresses, "| env:", env)
    print("count_words:", count_words("ok ok fail ok timeout fail".split()))
    services = {"ssh": 22, "https": 443}
    print("https port:", lookup_port(services, "https"), "| ftp port:", lookup_port(services, "ftp"))
    print("invert:", invert({"web01": "10.0.0.5", "db01": "10.0.0.10"}))
    print("merge:", merge_config({"level": "info", "region": "us-east"}, {"level": "debug"}))
