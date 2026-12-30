"""Lesson 014 · String methods

Run this file:   python3 python/014-string-methods/lesson.py

A METHOD is a function that belongs to a value. You call it with a dot:
"hello".upper(). Strings have dozens of handy methods for cleaning,
checking, splitting and joining text.

Big rule: strings are IMMUTABLE (they can't change). Every method gives
you back a NEW string, so you must save the result:  name = name.strip()
"""

# --- 1. Cleaning: strip() removes spaces/newlines from both ends. ---
raw = "   Web01.Example.COM  \n"
print(repr(raw.strip()))           # 'Web01.Example.COM'
print(raw.strip().lower())         # you can chain methods: web01.example.com

# --- 2. Checking: startswith / endswith / in / isdigit return True/False. ---
print("ERROR disk full".startswith("ERROR"))   # True
print("backup.tar.gz".endswith(".gz"))         # True
print("8080".isdigit(), "80a".isdigit())       # True False

# --- 3. Finding and replacing. ---
line = "user=kevin;role=admin"
print(line.find("role"))                 # 11  (index where it starts, -1 if missing)
print(line.replace(";", " | "))          # user=kevin | role=admin
print("a-b-c".count("-"))                # 2

# --- 4. split() turns one string into a list; join() does the reverse. ---
print("10.0.0.5".split("."))             # ['10', '0', '0', '5']
print("one  two\tthree".split())         # no argument = split on any whitespace
print(", ".join(["web01", "web02"]))     # 'web01, web02'  (join is called on the glue)


def normalize_hostname(name: str) -> str:
    """Trim whitespace, lowercase, and drop a trailing dot (DNS style)."""
    return name.strip().lower().rstrip(".")


def parse_key_value(line: str) -> dict[str, str]:
    """Turn 'a=1; b=2' into {'a': '1', 'b': '2'}. Skips empty or broken parts."""
    result: dict[str, str] = {}
    for part in line.split(";"):
        key, sep, value = part.partition("=")   # partition splits on the FIRST '='
        if sep and key.strip():                 # sep is '' when there was no '='
            result[key.strip()] = value.strip()
    return result


def is_valid_ipv4(text: str) -> bool:
    """Return True if text looks like an IPv4 address, e.g. '192.168.1.10'."""
    parts = text.strip().split(".")
    if len(parts) != 4:
        return False
    for part in parts:
        if not part.isdigit() or int(part) > 255:
            return False
    return True


def log_level(line: str) -> str:
    """Return the level word (ERROR, WARN, INFO...) at the start of a log line.

    Case doesn't matter. Returns 'UNKNOWN' for a blank line.
    """
    words = line.split()
    if not words:
        return "UNKNOWN"
    return words[0].rstrip(":").upper()


if __name__ == "__main__":
    print("\n--- demo ---")
    print(normalize_hostname("  DB01.Corp.Local. "))
    print(parse_key_value("host=web01; port=443; broken; env = prod"))
    for ip in ["192.168.1.10", "10.0.0.256", "1.2.3", "a.b.c.d"]:
        print(f"{ip:<14} valid? {is_valid_ipv4(ip)}")
    print(log_level("error: disk /var is 98% full"))
    print(f"{'host':<8}|{'status':^10}|{'ms':>5}")   # format alignment: < left, ^ center, > right
    print(f"{'web01':<8}|{'up':^10}|{42:>5}")
