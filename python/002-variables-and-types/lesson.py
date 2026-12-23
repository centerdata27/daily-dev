"""Lesson 002 · Variables & data types

Run this file:   python3 python/002-variables-and-types/lesson.py

Everything you read from outside a program (a config file, input(), a CSV, a
command-line argument) arrives as TEXT. This lesson is about turning that text
into the right type, and knowing which values Python treats as "empty".
"""

# --- 1. Variables can be re-pointed at a value of a different type. ---
port = "8080"           # str: it LOOKS like a number, but it's text
port = int(port)        # now an int. int() converts text -> whole number
ratio = float("0.25")   # float() converts text -> decimal
label = str(443)        # str() converts anything -> text
nothing = None          # None means "no value yet" (like null in JavaScript)

# --- 2. Truthiness: every value counts as True or False in an if. ---
# These are all "falsy": 0, 0.0, "" (empty text), [] (empty list), None, False
# Almost everything else is "truthy", including the text "0" and "False"!


def is_truthy(value: object) -> bool:
    """Return what Python would decide in `if value:`."""
    return bool(value)


def parse_port(text: str) -> int:
    """Turn text like "443" into an int port number (1-65535).

    int(" 22 ") ignores spaces around the number. int("abc") raises ValueError.
    """
    number = int(text)
    if number < 1 or number > 65535:
        raise ValueError(f"port out of range: {number}")
    return number


def parse_bool(text: str) -> bool:
    """Read a yes/no setting from a config file.

    bool("false") is True (it's non-empty text), so we must compare the words.
    .strip() removes spaces, .lower() makes "YES" and "yes" the same.
    """
    word = text.strip().lower()
    if word in ("true", "yes", "on", "1"):
        return True
    if word in ("false", "no", "off", "0", ""):
        return False
    raise ValueError(f"not a yes/no value: {text!r}")


def to_number(text: str) -> int | float:
    """Return an int for "42" and a float for "42.5" or "1e3"."""
    cleaned = text.strip()
    if "." in cleaned or "e" in cleaned.lower():
        return float(cleaned)
    return int(cleaned)


if __name__ == "__main__":
    print("port is", port, "with type", type(port).__name__)
    print("ratio * 100 =", ratio * 100)
    print("label + '/tcp' =", label + "/tcp")
    print("nothing is None?", nothing is None)

    print("\nTruthiness:")
    for value in [0, 1, "", "0", "False", [], [0], None]:
        print(f"  {value!r:8} -> {is_truthy(value)}")

    print("\nReading a config:")
    print("  parse_port(' 22 ') =", parse_port(" 22 "))
    print("  parse_bool('Yes')  =", parse_bool("Yes"))
    print("  bool('false')      =", bool("false"), " <- the trap parse_bool avoids")
    print("  to_number('3') + to_number('0.5') =", to_number("3") + to_number("0.5"))
