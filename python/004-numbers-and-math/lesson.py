"""Lesson 004 · Numbers & math operators

Run this file:   python3 python/004-numbers-and-math/lesson.py

Python has two everyday number types: int (whole numbers, any size) and
float (numbers with a decimal point). The math operators work on both, but
a few of them behave in ways worth knowing before they surprise you.
"""

# --- 1. The operators. ---
a = 17
b = 5
add = a + b        # 22
sub = a - b        # 12
mul = a * b        # 85
div = a / b        # 3.4  -> /  ALWAYS gives a float, even 10 / 2 == 5.0
floor = a // b     # 3    -> // divides and drops the remainder (rounds down)
rem = a % b        # 2    -> %  is the remainder ("modulo")
power = 2 ** 10    # 1024 -> ** is "to the power of"
q, r = divmod(a, b)  # 3 and 2: // and % in one step, stored in two names

# --- 2. Order of operations: ** first, then * / // %, then + -. ---
no_parens = 2 + 3 * 4      # 14
with_parens = (2 + 3) * 4  # 20  -> use parentheses when in doubt

# --- 3. Floats are close, not exact. ---
tiny_error = 0.1 + 0.2     # 0.30000000000000004 (binary can't store 0.1 exactly)
rounded = round(0.1 + 0.2, 2)  # 0.3 -> round when you show or compare money/percent
bankers = round(2.5)       # 2  -> round() goes to the nearest EVEN on a tie

# --- 4. Converting and helpers. ---
from_text = int("42") + float("1.5")   # 43.5 (text from input/files must be converted)
chopped = int(9.99)                    # 9   -> int() cuts the decimals off, no rounding
helpers = (abs(-7), min(3, 8, 1), max(3, 8, 1))   # (7, 1, 8)

SECONDS_PER_DAY = 24 * 60 * 60   # 86400; ALL_CAPS names mean "constant, don't change"
GIB = 1024 ** 3                  # bytes in one gibibyte (what most OS tools call a "GB")


def format_duration(seconds: int) -> str:
    """Turn a number of seconds into "Xh MMm SSs", e.g. 7509 -> "2h 05m 09s"."""
    if seconds < 0:
        raise ValueError("seconds cannot be negative")
    hours, rest = divmod(seconds, 3600)
    minutes, secs = divmod(rest, 60)
    return f"{hours}h {minutes:02d}m {secs:02d}s"


def racks_needed(servers: int, per_rack: int) -> int:
    """How many racks hold `servers` if each rack fits `per_rack`? (round UP)

    (servers + per_rack - 1) // per_rack is the classic integer "ceiling divide".
    """
    if per_rack <= 0:
        raise ValueError("per_rack must be positive")
    return (servers + per_rack - 1) // per_rack


def bytes_to_gib(num_bytes: int) -> float:
    """Convert bytes to GiB, rounded to 2 decimals."""
    return round(num_bytes / GIB, 2)


def allowed_downtime_minutes(sla_percent: float, days: int = 30) -> float:
    """Minutes of downtime an SLA allows over `days` days, rounded to 1 decimal.

    99.9% over 30 days -> 43.2 minutes.
    """
    if not 0 <= sla_percent <= 100:
        raise ValueError("sla_percent must be between 0 and 100")
    total_minutes = days * SECONDS_PER_DAY / 60
    return round(total_minutes * (100 - sla_percent) / 100, 1)


if __name__ == "__main__":
    print(f"{a} + {b} = {add}   {a} - {b} = {sub}   {a} * {b} = {mul}")
    print(f"{a} / {b} = {div}   {a} // {b} = {floor}   {a} % {b} = {rem}   divmod = {(q, r)}")
    print(f"2 ** 10 = {power}   2 + 3 * 4 = {no_parens}   (2 + 3) * 4 = {with_parens}")
    print(f"0.1 + 0.2 = {tiny_error}  -> rounded: {rounded}   round(2.5) = {bankers}")
    print(f"int('42') + float('1.5') = {from_text}   int(9.99) = {chopped}   abs/min/max = {helpers}")

    print("\nPractical math:")
    print("Job ran for", format_duration(7509))
    print("42 servers, 16 per rack ->", racks_needed(42, 16), "racks")
    print("Disk 512110190592 bytes =", bytes_to_gib(512_110_190_592), "GiB")
    print("SLA 99%    allows", allowed_downtime_minutes(99.0), "min down per 30 days")
    print("SLA 99.9%  allows", allowed_downtime_minutes(99.9), "min down per 30 days")
    print("SLA 99.99% allows", allowed_downtime_minutes(99.99), "min down per 30 days")
