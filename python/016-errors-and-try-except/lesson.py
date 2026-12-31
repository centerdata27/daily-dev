"""Lesson 016 · Errors & try/except

Run this file:   python3 python/016-errors-and-try-except/lesson.py

When something goes wrong, Python RAISES an exception (an error object).
If nobody handles it, the script stops and prints a traceback.
`try/except` lets you catch an error and decide what to do instead:

    try:
        risky_thing()
    except SomeError:
        plan_b()
"""

# --- 1. A few errors you will meet all the time. ---
#   int("abc")        -> ValueError    (right type, bad value)
#   10 / 0            -> ZeroDivisionError
#   {"a": 1}["b"]     -> KeyError      (missing dict key)
#   [1, 2][5]         -> IndexError    (list position out of range)
#   "1" + 1           -> TypeError     (wrong type for the operation)

# --- 2. Catch one specific error. ---
try:
    port = int("eighty")
except ValueError as err:                # `as err` gives you the error object
    print(f"Could not convert: {err}")   # invalid literal for int() ...
    port = 80                            # fall back to a sensible default


def to_port(text: str) -> int | None:
    """Turn text like "443" into a valid port (1-65535), or None if it isn't one."""
    try:
        number = int(text.strip())
    except ValueError:                   # not a number at all
        return None
    if 1 <= number <= 65535:
        return number
    return None                          # a number, but out of range


def safe_ratio(done: float, total: float) -> float:
    """Return done / total, or 0.0 when total is zero (nothing to divide by)."""
    try:
        return done / total
    except ZeroDivisionError:
        return 0.0


# --- 3. Several except blocks, plus else and finally. ---
#   else    -> runs only if NO error happened
#   finally -> ALWAYS runs (good for cleanup, like closing things)
def lookup(config: dict, key: str) -> str:
    """Read config[key] as text; say clearly what went wrong instead of crashing."""
    try:
        value = config[key]
    except KeyError:
        return f"missing: {key}"
    except TypeError:                    # config wasn't a dict (e.g. None)
        return "config is not a dictionary"
    else:
        return str(value)


# --- 4. Raising your own errors: refuse bad input loudly. ---
def require_positive(name: str, value: int) -> int:
    """Return value if it is > 0, otherwise raise ValueError with a helpful message."""
    if value <= 0:
        raise ValueError(f"{name} must be positive, got {value}")
    return value


if __name__ == "__main__":
    print("to_port('443')   ->", to_port("443"))
    print("to_port('http')  ->", to_port("http"))
    print("to_port('70000') ->", to_port("70000"))
    print("safe_ratio(3, 0) ->", safe_ratio(3, 0))
    print("lookup ->", lookup({"host": "web01"}, "host"), "|", lookup({}, "port"))
    try:
        require_positive("timeout", -5)
    except ValueError as err:
        print("Caught:", err)
    finally:
        print("finally always runs")
