"""Lesson 003 · Strings & f-strings

Run this file:   python3 python/003-strings-and-f-strings/lesson.py

A string (str) is a sequence of characters. You can measure it with len(),
pick characters out of it by position, cut slices out of it, and build new
strings with f-strings. Strings never change in place: every operation gives
you a NEW string.
"""

# --- 1. Making strings: single or double quotes mean the same thing. ---
host = "web-01"
greeting = 'Hello'
path = "C:\\logs\\app.log"      # \\ is one backslash, \n is a newline, \t a tab
banner = "=" * 20               # * repeats a string: "===================="
full = greeting + ", " + host   # + glues strings together ("concatenation")

# --- 2. Indexing and slicing: positions start at 0. ---
#   "web-01"   w=0 e=1 b=2 -=3 0=4 1=5   and from the end: 1=-1 0=-2 ...
first = host[0]        # "w"
last = host[-1]        # "1"
prefix = host[:3]      # "web"  -> from the start up to (not including) 3
suffix = host[4:]      # "01"   -> from 4 to the end

# --- 3. f-strings: put f before the quotes, then {expressions} inside. ---
cpu = 0.8734
summary = f"{host} CPU at {cpu:.1%}"   # .1% -> percent with 1 decimal: 87.3%
# Format spec after the colon:  {x:.2f} 2 decimals, {x:,} thousands commas,
# {x:<10} left-align in 10 chars, {x:>10} right-align, {x:^10} center.


def shorten(text: str, width: int) -> str:
    """Cut text to at most `width` characters, ending with "..." if it was cut."""
    if width < 3:
        raise ValueError("width must be at least 3")
    if len(text) <= width:
        return text
    return text[: width - 3] + "..."


def mask_secret(secret: str, visible: int = 4) -> str:
    """Hide all but the last `visible` characters, like "********abcd".

    Short secrets are fully hidden so we never leak most of a password.
    """
    if len(secret) <= visible:
        return "*" * len(secret)
    return "*" * (len(secret) - visible) + secret[-visible:]


def format_row(host: str, status: str, latency_ms: float) -> str:
    """Return one fixed-width table row: host (12, left), status (6, centered),
    latency (8, right, 1 decimal) followed by " ms"."""
    return f"{host:<12}{status:^6}{latency_ms:>8.1f} ms"


def usage_line(name: str, used_gb: float, total_gb: float) -> str:
    """Return e.g. "disk: 45.5/100.0 GB (45.5%)"."""
    if total_gb <= 0:
        raise ValueError("total_gb must be positive")
    return f"{name}: {used_gb:.1f}/{total_gb:.1f} GB ({used_gb / total_gb:.1%})"


if __name__ == "__main__":
    print(banner)
    print(full)
    print("path:", path, "| length:", len(path))
    print(f"first={first!r} last={last!r} prefix={prefix!r} suffix={suffix!r}")
    print(summary)
    print(f"big number with commas: {1234567:,}")

    print("\nTable built with f-string alignment:")
    print(f"{'HOST':<12}{'STATE':^6}{'LATENCY':>11}")   # same widths as format_row
    print(format_row("web-01", "UP", 12.345))
    print(format_row("db-primary", "UP", 3.2))
    print(format_row("cache-02", "DOWN", 0))

    print("\n" + usage_line("disk", 45.5, 100))
    print("API key:", mask_secret("sk-live-9f8e7d6c5b4a"))
    print("Subject:", shorten("Server web-01 did not answer health checks for 5 minutes", 30))
