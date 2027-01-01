"""Lesson 019 - Sorting with key= and lambda.

sorted() returns a NEW sorted list; list.sort() sorts the list in place.
Both take key=, a function that turns each item into "the thing to compare".
A lambda is a tiny one-line function with no name: lambda x: x * 2
"""

# --- 1. Plain sorting --------------------------------------------------------
# Numbers sort small to big; strings sort A-Z (uppercase before lowercase!).
ports = [443, 22, 8080, 80]
print(sorted(ports))                    # [22, 80, 443, 8080]  (ports unchanged)
print(sorted(ports, reverse=True))      # [8080, 443, 80, 22]

# --- 2. key= : sort by something computed from each item ----------------------
hosts = ["web01", "DB01", "cache", "app"]
print(sorted(hosts))                    # ['DB01', 'app', 'cache', 'web01']
print(sorted(hosts, key=str.lower))     # ['app', 'cache', 'DB01', 'web01']
print(sorted(hosts, key=len))           # shortest name first

# --- 3. lambda : a throwaway function written right where you need it ---------
# These two do the same thing:
def disk_used(server: dict) -> int:
    return server["disk"]

servers = [{"name": "web01", "disk": 71}, {"name": "db01", "disk": 93}]
by_disk = sorted(servers, key=disk_used)
by_disk_too = sorted(servers, key=lambda s: s["disk"])
assert by_disk == by_disk_too


def sort_hosts_naturally(names: list[str]) -> list[str]:
    """Sort names case-insensitively, so 'DB01' sits between 'app' and 'web01'."""
    return sorted(names, key=lambda name: name.lower())


def top_disk_users(servers: list[dict], count: int = 3) -> list[str]:
    """Return the names of the `count` servers with the highest disk % (fullest first)."""
    if count < 0:
        raise ValueError("count must be 0 or more")
    fullest = sorted(servers, key=lambda s: s["disk"], reverse=True)
    return [s["name"] for s in fullest[:count]]


def sort_tickets(tickets: list[tuple[str, int, int]]) -> list[tuple[str, int, int]]:
    """Sort (ticket_id, priority, age_hours): priority 1 first, then OLDEST first.

    A key can return a tuple; Python compares tuples item by item.
    Negating the age makes bigger ages come first without reverse=True.
    """
    return sorted(tickets, key=lambda t: (t[1], -t[2]))


def sort_versions(versions: list[str]) -> list[str]:
    """Sort version strings like '1.10.0' as numbers, not text ('1.9' < '1.10')."""
    return sorted(versions, key=lambda v: tuple(int(part) for part in v.split(".")))


if __name__ == "__main__":
    print("\nCase-insensitive:", sort_hosts_naturally(["web01", "DB01", "app"]))
    fleet = [
        {"name": "web01", "disk": 71},
        {"name": "db01", "disk": 93},
        {"name": "cache", "disk": 40},
        {"name": "files", "disk": 88},
    ]
    print("Fullest disks:   ", top_disk_users(fleet, 2))
    queue = [("T-3", 2, 5), ("T-1", 1, 2), ("T-2", 1, 30), ("T-4", 3, 99)]
    print("Ticket order:    ", [t[0] for t in sort_tickets(queue)])
    vs = ["1.10.0", "1.2.0", "1.9.3", "2.0.0"]
    print("As text:         ", sorted(vs))
    print("As versions:     ", sort_versions(vs))
