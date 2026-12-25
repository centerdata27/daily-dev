"""Lesson 005 · Booleans & if/elif/else

Run this file:   python3 python/005-booleans-and-if/lesson.py

A bool is either True or False. Comparisons produce bools, and if/elif/else
uses them to decide which lines of code run. This is how a script "thinks".
"""

# --- 1. Comparisons give you True or False. ---
cpu = 85
over_limit = cpu > 80        # True
exactly = cpu == 85          # True   -> == compares, a single = assigns
not_equal = cpu != 100       # True
in_range = 50 <= cpu <= 90   # True   -> Python lets you chain comparisons

# --- 2. Combine bools with and / or / not. ---
is_weekend = False
is_night = True
quiet_time = is_weekend or is_night   # True if EITHER side is True
both = is_weekend and is_night        # True only if BOTH are True
awake = not is_night                  # flips True <-> False

# --- 3. "Truthiness": empty or zero values count as False in an if. ---
# False, 0, 0.0, "" (empty string), None, and empty lists/dicts are "falsy".
# Everything else is "truthy". bool() shows you which one a value is.
truthy_checks = (bool(0), bool(""), bool("down"), bool(3))  # (False, False, True, True)

# --- 4. if / elif / else: the FIRST True branch wins, the rest are skipped. ---
# Indentation (4 spaces) shows which lines belong to each branch.
if cpu >= 95:
    cpu_note = "on fire"
elif cpu >= 80:          # only checked if the line above was False
    cpu_note = "busy"
else:                    # runs when nothing above was True
    cpu_note = "fine"

# A one-line "conditional expression" for simple either/or choices:
label = "UP" if cpu < 100 else "MAXED"


def disk_status(percent_used: float) -> str:
    """Return "OK", "WARNING" (>= 80%) or "CRITICAL" (>= 95%) for a disk."""
    if not 0 <= percent_used <= 100:
        raise ValueError("percent_used must be between 0 and 100")
    if percent_used >= 95:      # check the most serious case FIRST
        return "CRITICAL"
    elif percent_used >= 80:
        return "WARNING"
    else:
        return "OK"


def http_status_class(code: int) -> str:
    """Describe an HTTP status code: 200 -> "success", 404 -> "client error", etc."""
    if 200 <= code < 300:
        return "success"
    elif 300 <= code < 400:
        return "redirect"
    elif 400 <= code < 500:
        return "client error"
    elif 500 <= code < 600:
        return "server error"
    return "unknown"            # no else needed: we only get here if nothing matched


def is_business_hours(hour: int, weekday: int) -> bool:
    """True from 9:00 to 16:59, Monday (0) to Friday (4)."""
    return weekday < 5 and 9 <= hour < 17   # the comparison itself IS the bool


def should_page(severity: str, hour: int, weekday: int) -> bool:
    """Wake someone up? Always for "critical"; for "high" only in business hours."""
    severity = severity.lower()
    if severity == "critical":
        return True
    if severity == "high" and is_business_hours(hour, weekday):
        return True
    return False


if __name__ == "__main__":
    print(f"cpu={cpu}: >80? {over_limit}  ==85? {exactly}  !=100? {not_equal}  50..90? {in_range}")
    print(f"weekend or night: {quiet_time}   weekend and night: {both}   not night: {awake}")
    print(f"bool(0), bool(''), bool('down'), bool(3) -> {truthy_checks}")
    print(f"cpu note: {cpu_note}   label: {label}")

    print("\nDecisions:")
    print(f"  disk 42% -> {disk_status(42)}   88% -> {disk_status(88)}   97% -> {disk_status(97)}")
    print(f"  HTTP 200 -> {http_status_class(200)}   301 -> {http_status_class(301)}")
    print(f"  HTTP 404 -> {http_status_class(404)}   503 -> {http_status_class(503)}")
    print("  Page for 'high' on Tuesday 10:00?", should_page("high", 10, 1))
    print("  Page for 'high' on Saturday 03:00?", should_page("high", 3, 5))
    print("  Page for 'CRITICAL' on Saturday 03:00?", should_page("CRITICAL", 3, 5))
