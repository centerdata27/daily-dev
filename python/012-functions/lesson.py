"""Lesson 012 · Functions

Run this file:   python3 python/012-functions/lesson.py

A function is a named, reusable block of code. You DEFINE it once with
`def`, then CALL it as many times as you like. It can take inputs
(parameters) and hand back a result with `return`.
"""


# --- 1. The simplest function: no inputs, no return value. ---
def say_hello():
    print("Hello from a function!")
# Nothing happens until you CALL it: say_hello()


# --- 2. Parameters, type hints, a docstring and return. ---
# `name: str` is a type hint (a note for readers and tools; Python
# doesn't enforce it). `-> str` says what the function returns.
# The """docstring""" right under `def` explains what it does.
def greet(name: str) -> str:
    """Return a greeting for one person."""
    return f"Hello, {name}!"  # return sends the value back to the caller


# --- 3. Default values: a parameter that is optional. ---
def disk_alert(host: str, used_percent: float, threshold: float = 90.0) -> str:
    """Return 'ALERT' or 'OK' for a host's disk usage.

    threshold defaults to 90 when the caller doesn't pass one.
    """
    status = "ALERT" if used_percent >= threshold else "OK"
    return f"{host}: {status} ({used_percent:.0f}% used)"


# --- 4. Returning early, and returning more than one value. ---
def average(numbers: list[float]) -> float:
    """Return the average of a list, or 0.0 for an empty list."""
    if not numbers:      # guard clause: handle the edge case first...
        return 0.0       # ...and leave the function right away
    return sum(numbers) / len(numbers)


def min_max(numbers: list[float]) -> tuple[float, float]:
    """Return (smallest, largest). A tuple lets one function return two values."""
    if not numbers:
        raise ValueError("min_max() needs at least one number")
    return min(numbers), max(numbers)


# --- 5. print vs return (a classic beginner mix-up). ---
# print() only SHOWS text on screen. return GIVES a value back so the
# rest of your program can use it. A function with no return gives None.
def shout_print(word: str) -> None:
    print(word.upper())   # shows it, but the caller gets None back


if __name__ == "__main__":
    say_hello()
    print(greet("Kevin"))

    # Positional vs keyword arguments: both calls do the same thing.
    print(disk_alert("web01", 95))
    print(disk_alert("db01", 72, threshold=70))       # override the default
    print(disk_alert(host="mail01", used_percent=40))  # keyword arguments

    response_ms = [120, 85, 240, 99]
    print("average:", average(response_ms))
    low, high = min_max(response_ms)                   # unpack the tuple (lesson 009)
    print(f"fastest {low} ms, slowest {high} ms")

    result = shout_print("done")
    print("shout_print returned:", result)            # None
