"""Lesson 008 · Lists

Run this file:   python3 python/008-lists/lesson.py

A list is an ordered collection you can change. It is written with
square brackets: ["web01", "db01"]. Lists can grow, shrink, be sorted,
and be read by position (index). Index 0 is the FIRST item.
"""

# --- 1. Making a list and reading items by index. ---
servers = ["web01", "web02", "db01"]
first = servers[0]        # "web01"  (counting starts at 0)
last = servers[-1]        # "db01"   (negative indexes count from the end)
size = len(servers)       # 3

# --- 2. Lists are MUTABLE: you can change them in place. ---
servers.append("cache01")     # add to the end   -> 4 items
servers.insert(0, "lb01")     # add at index 0   -> "lb01" is now first
servers.remove("web02")       # remove by value (first match only)
popped = servers.pop()        # remove AND return the last item: "cache01"
servers[1] = "web01-new"      # replace the item at index 1

# --- 3. Slicing: list[start:stop] makes a NEW list (stop is excluded, like range). ---
ports = [22, 80, 443, 3306, 8080]
first_two = ports[:2]         # [22, 80]
middle = ports[1:4]           # [80, 443, 3306]
reversed_copy = ports[::-1]   # [8080, 3306, 443, 80, 22]

# --- 4. Membership and sorting. ---
has_ssh = 22 in ports         # True
by_size = sorted([30, 5, 12]) # sorted() returns a NEW list: [5, 12, 30]


def add_unique(items: list[str], new_item: str) -> list[str]:
    """Append new_item only if it is not already in the list. Returns the list.

    This CHANGES the list you pass in (lists are mutable).
    """
    if new_item not in items:
        items.append(new_item)
    return items


def top_n(values: list[int], n: int) -> list[int]:
    """Return the n largest values, biggest first. The original list is not changed."""
    if n < 0:
        raise ValueError("n must be 0 or more")
    return sorted(values, reverse=True)[:n]   # sort a copy, then slice the front


def average(values: list[float]) -> float:
    """Return the mean of the values. An empty list raises ValueError."""
    if not values:                  # an empty list counts as False
        raise ValueError("cannot average an empty list")
    return sum(values) / len(values)


def split_by_status(codes: list[int]) -> tuple[list[int], list[int]]:
    """Split HTTP codes into (ok, errors). Errors are 400 or higher; order is kept."""
    ok: list[int] = []
    errors: list[int] = []
    for code in codes:              # for loops from lesson 007
        if code >= 400:
            errors.append(code)
        else:
            ok.append(code)
    return ok, errors


if __name__ == "__main__":
    print(f"first={first} last={last} size={size}")
    print("after changes:", servers, "| popped:", popped)
    print("slices:", first_two, middle, reversed_copy, "| ssh open?", has_ssh)
    print("add_unique:", add_unique(["web01"], "web01"), add_unique(["web01"], "db01"))
    response_ms = [120, 85, 430, 99, 310]
    print("slowest 3 responses (ms):", top_n(response_ms, 3))
    print(f"average response: {average(response_ms):.1f} ms")
    print("ok vs errors:", split_by_status([200, 404, 301, 500, 200]))
