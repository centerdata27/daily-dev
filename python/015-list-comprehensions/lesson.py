"""Lesson 015 · List comprehensions

Run this file:   python3 python/015-list-comprehensions/lesson.py

A LIST COMPREHENSION builds a new list in one line:

    [expression for item in iterable if condition]

Read it left to right as: "give me EXPRESSION, for each ITEM in ITERABLE,
but only IF CONDITION is true". The `if` part is optional.
"""

# --- 1. The long way vs. the comprehension way. ---
ports = [22, 80, 443, 8080]
labels = []
for p in ports:                          # the for-loop version (lesson 007)
    labels.append(f"port-{p}")
print(labels)

labels = [f"port-{p}" for p in ports]   # same result, one line
print(labels)                            # ['port-22', 'port-80', ...]

# --- 2. Filtering with `if` at the end: keep only some items. ---
print([p for p in ports if p > 100])     # [443, 8080]

# --- 3. Transform AND filter at once. ---
names = ["  Web01 ", "", "DB01", "   "]
print([n.strip().lower() for n in names if n.strip()])   # ['web01', 'db01']

# --- 4. if/else goes BEFORE the `for` (it picks a value, it doesn't filter). ---
print(["high" if p > 1024 else "low" for p in ports])    # ['low', 'low', 'low', 'high']

# --- 5. Cousins: dict and set comprehensions use { }. ---
print({p: p > 1024 for p in ports})      # {22: False, 80: False, 443: False, 8080: True}
print({n % 3 for n in range(10)})        # {0, 1, 2}  (sets drop duplicates)


def squares(n: int) -> list[int]:
    """Return the squares of 1..n, e.g. squares(3) -> [1, 4, 9]."""
    return [i * i for i in range(1, n + 1)]


def high_usage(disks: dict[str, int], threshold: int = 90) -> list[str]:
    """Return the sorted mount points whose usage % is at or above threshold."""
    return sorted(mount for mount, pct in disks.items() if pct >= threshold)


def clean_hosts(raw: list[str]) -> list[str]:
    """Strip and lowercase hostnames, dropping blanks and '#' comment lines."""
    cleaned = [h.strip().lower() for h in raw]
    return [h for h in cleaned if h and not h.startswith("#")]


def flatten(groups: list[list[str]]) -> list[str]:
    """Flatten a list of lists into one list, keeping the order.

    Two `for` parts read in the same order as nested loops:
    outer loop first, inner loop second.
    """
    return [item for group in groups for item in group]


if __name__ == "__main__":
    print("\n--- demo ---")
    print("squares(5):", squares(5))
    disks = {"/": 72, "/var": 95, "/home": 90, "/tmp": 12}
    print("disks at 90%+:", high_usage(disks))
    hosts_file = ["# web tier", " WEB01 ", "web02", "", "  DB01\n"]
    print("clean hosts:", clean_hosts(hosts_file))
    racks = [["web01", "web02"], ["db01"], []]
    print("all servers:", flatten(racks))
