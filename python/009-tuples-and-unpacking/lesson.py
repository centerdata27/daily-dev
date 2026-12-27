"""Lesson 009 · Tuples & unpacking

Run this file:   python3 python/009-tuples-and-unpacking/lesson.py

A tuple is like a list that can't be changed (it is IMMUTABLE).
It is written with round brackets: ("web01", 443). Use a tuple for a
small, fixed group of values that belong together, like (host, port).
"Unpacking" means pulling the values out into separate variables.
"""

# --- 1. Making a tuple and reading it (indexes work just like lists). ---
endpoint = ("web01", 443)
host = endpoint[0]            # "web01"
port = endpoint[1]            # 443
single = ("only",)            # a 1-item tuple NEEDS the trailing comma
empty = ()                    # an empty tuple

# --- 2. Tuples are IMMUTABLE: endpoint[1] = 80 would raise a TypeError. ---
# To "change" one, build a new tuple instead:
moved = (endpoint[0], 8443)   # ("web01", 8443)

# --- 3. Unpacking: one variable per item, in order. ---
name, number = endpoint       # name = "web01", number = 443
a, b = 1, 2
a, b = b, a                   # swap two values in one line: a = 2, b = 1

# --- 4. Star unpacking: *rest collects "everything else" into a LIST. ---
first, *rest = [10, 20, 30, 40]     # first = 10, rest = [20, 30, 40]
*_, newest = ["v1", "v2", "v3"]     # "_" is a name for values we ignore

# --- 5. Unpacking inside a for loop. ---
checks = [("web01", True), ("db01", False)]
down = []
for h, ok in checks:          # each item is a tuple, unpacked into h and ok
    if not ok:
        down.append(h)        # down = ["db01"]


def parse_endpoint(text: str) -> tuple[str, int]:
    """Turn "host:port" into a (host, port) tuple. Raises ValueError if malformed."""
    if text.count(":") != 1:
        raise ValueError(f"expected host:port, got {text!r}")
    host_part, port_part = text.split(":")   # unpack the 2 pieces
    if not host_part or not port_part.isdigit():
        raise ValueError(f"expected host:port, got {text!r}")
    return host_part, int(port_part)          # returning "a, b" returns a tuple


def min_max(values: list[float]) -> tuple[float, float]:
    """Return (smallest, largest) so the caller can unpack both at once."""
    if not values:
        raise ValueError("cannot take min/max of an empty list")
    return min(values), max(values)


def head_and_tail(items: list[str]) -> tuple[str, list[str]]:
    """Split a list into (first item, list of the rest) using star unpacking."""
    if not items:
        raise ValueError("list is empty")
    first_item, *others = items
    return first_item, others


def swap_pair(pair: tuple[str, str]) -> tuple[str, str]:
    """Return the pair with its two items in the opposite order."""
    left, right = pair
    return right, left


if __name__ == "__main__":
    print(f"endpoint={endpoint} host={host} port={port} single={single} empty={empty}")
    print("moved:", moved, "| unpacked:", name, number, "| swapped a, b:", a, b)
    print("first/rest:", first, rest, "| newest:", newest, "| down:", down)
    h, p = parse_endpoint("db01:5432")
    print(f"parsed -> host={h}, port={p} (type {type(p).__name__})")
    low, high = min_max([120, 85, 430, 99])
    print(f"fastest {low} ms, slowest {high} ms")
    print("head/tail:", head_and_tail(["lb01", "web01", "web02"]))
    print("swap_pair:", swap_pair(("primary", "replica")))
