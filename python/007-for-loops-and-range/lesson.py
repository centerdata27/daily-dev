"""Lesson 007 · for loops & range

Run this file:   python3 python/007-for-loops-and-range/lesson.py

A for loop runs its body once for EACH item in a sequence: every
character of a string, every item of a list, or every number that
range() produces. Python moves to the next item for you, so there is
no counter to forget (unlike the while loops in lesson 006).
"""

# --- 1. Looping over a string: one character per pass. ---
letters = 0
for char in "ping":       # char is "p", then "i", then "n", then "g"
    letters += 1
# letters is now 4

# --- 2. range(stop), range(start, stop), range(start, stop, step) ---
# range(5)          -> 0, 1, 2, 3, 4      (starts at 0, STOPS BEFORE 5)
# range(1, 6)       -> 1, 2, 3, 4, 5
# range(0, 10, 3)   -> 0, 3, 6, 9         (step = jump size)
# range(5, 0, -1)   -> 5, 4, 3, 2, 1      (negative step counts down)
total = 0
for i in range(1, 6):
    total += i            # 1 + 2 + 3 + 4 + 5
# total is now 15

# --- 3. Need the position too? enumerate() gives (index, item) pairs. ---
for position, server in enumerate(["web01", "db01"], start=1):
    pass                  # position is 1 then 2; server is "web01" then "db01"


def sum_between(start: int, stop: int) -> int:
    """Add every whole number from start to stop, INCLUDING stop.

    sum_between(1, 5) -> 15. If start > stop, nothing is added -> 0.
    """
    total = 0
    for number in range(start, stop + 1):   # + 1 because range stops before stop
        total += number
    return total


def host_ips(prefix: str, first: int, last: int) -> list[str]:
    """Build IP addresses for a block of hosts.

    host_ips("10.0.0", 5, 7) -> ["10.0.0.5", "10.0.0.6", "10.0.0.7"]
    """
    if not 0 <= first <= 255 or not 0 <= last <= 255:
        raise ValueError("host numbers must be between 0 and 255")
    ips = []
    for host in range(first, last + 1):
        ips.append(f"{prefix}.{host}")      # f-strings from lesson 003
    return ips


def count_errors(status_codes: list[int]) -> int:
    """Count HTTP status codes that are errors (400 or higher)."""
    errors = 0
    for code in status_codes:   # loop straight over the items, no index needed
        if code >= 400:
            errors += 1
    return errors


def first_error_line(status_codes: list[int]) -> int:
    """Return the 1-based line number of the first error code, or -1 if none.

    Shows enumerate() and leaving a for loop early with return.
    """
    for line, code in enumerate(status_codes, start=1):
        if code >= 400:
            return line         # stop looping: we already have the answer
    return -1                   # the loop finished without finding one


if __name__ == "__main__":
    print(f"letters in 'ping': {letters} | 1+2+3+4+5 = {total}")
    print("countdown:", end=" ")
    for n in range(5, 0, -1):
        print(n, end=" ")       # end=" " keeps everything on one line
    print("liftoff!")
    print("sum_between(1, 100):", sum_between(1, 100))
    print("host_ips('192.168.1', 10, 13):", host_ips("192.168.1", 10, 13))
    codes = [200, 200, 301, 404, 200, 500]
    print(f"log codes {codes}: {count_errors(codes)} errors,", end=" ")
    print(f"first on line {first_error_line(codes)}")
