"""Lesson 011 · Sets

Run this file:   python3 python/011-sets/lesson.py

A set is an UNORDERED collection of UNIQUE items, written with curly
brackets: {"web01", "db01"}. Adding something that is already there does
nothing. Sets are great for removing duplicates, fast "is it in here?"
checks, and comparing two groups (what's in both, what's missing).
"""

# --- 1. Making sets. Duplicates disappear automatically. ---
hosts = {"web01", "db01", "web01"}  # {"web01", "db01"} -> only 2 items
from_list = set(["a", "b", "a"])    # set() turns any list into a set
empty = set()                       # NOTE: {} is an empty DICT, not a set!

# --- 2. Adding, removing, checking. ---
hosts.add("mail01")                 # add one item (no error if already there)
hosts.discard("nope")               # remove if present, never raises an error
# hosts.remove("nope") would raise a KeyError because it isn't there.
has_db = "db01" in hosts            # membership test: very fast on sets

# --- 3. Set math: compare two groups. ---
expected = {"web01", "web02", "db01"}
running = {"web01", "db01", "test99"}
both = expected & running           # intersection: in both -> {"web01", "db01"}
either = expected | running         # union: in at least one
missing = expected - running        # difference: expected but not running -> {"web02"}
unexpected = running - expected     # -> {"test99"}
odd_ones = expected ^ running       # symmetric difference: in exactly one

# Sets have no order, so use sorted() when you want a predictable list.
missing_list = sorted(missing)      # ["web02"]


def unique_sorted(items: list[str]) -> list[str]:
    """Return the distinct items from a list, sorted A-Z."""
    return sorted(set(items))


def missing_hosts(expected: set[str], running: set[str]) -> list[str]:
    """Return hosts that should be running but aren't, sorted."""
    return sorted(expected - running)


def has_duplicates(items: list[str]) -> bool:
    """True if any item appears more than once.

    Trick: a set drops duplicates, so if it is shorter than the list,
    something was repeated.
    """
    return len(set(items)) != len(items)


def compare_groups(a: set[str], b: set[str]) -> dict[str, list[str]]:
    """Describe how two groups differ, with each list sorted.

    Returns {"both": [...], "only_a": [...], "only_b": [...]}.
    """
    return {
        "both": sorted(a & b),
        "only_a": sorted(a - b),
        "only_b": sorted(b - a),
    }


if __name__ == "__main__":
    print("hosts:", sorted(hosts))
    print("set() of ['a','b','a'] has", len(from_list), "items")
    print("missing:", missing_list, "| unexpected:", sorted(unexpected))
    logins = ["kevin", "ana", "kevin", "bob", "ana"]
    print("unique users:", unique_sorted(logins))
    print("any duplicate logins?", has_duplicates(logins))
    allowed = {"22", "80", "443"}
    open_ports = {"22", "443", "3389"}
    print("port check:", compare_groups(allowed, open_ports))
