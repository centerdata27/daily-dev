"""Lesson 001 · Intro to Python

Run this file:   python3 python/001-intro-to-python/lesson.py

Python reads a file from top to bottom and runs each line in order.
A line that starts with # is a comment: Python skips it. It's a note for people.
"""

# --- 1. Variables: a name that points to a value. No "let" or "const" needed. ---
name = "Kevin"          # text is a str (string)
lessons_done = 1        # whole numbers are int
coffee_level = 0.75     # decimals are float
is_learning = True      # True / False are bool (capital T and F!)

# --- 2. Indentation matters. ---
# JavaScript uses { } to group code. Python uses a colon and 4 spaces instead.
# Everything indented under "def" belongs to that function.


def greet(person: str) -> str:
    """Return a friendly greeting for one person."""
    # An f-string puts variables inside text: put f before the quotes, then {name}.
    return f"Hello, {person}! Welcome to Python."


def describe(value: object) -> str:
    """Return the value and its type, e.g. "42 has type int"."""
    # type(x) tells you what kind of value x is. .__name__ gives just the name.
    return f"{value!r} has type {type(value).__name__}"


def minutes_to_hours(minutes: int) -> str:
    """Turn minutes into "Hh Mm" text, e.g. 135 -> "2h 15m".

    //  is whole-number division (135 // 60 = 2)
    %   is the remainder         (135 % 60 = 15)
    """
    if minutes < 0:
        raise ValueError("minutes can't be negative")
    hours = minutes // 60
    mins = minutes % 60
    return f"{hours}h {mins}m"


# --- 3. The "main" block: runs only when you run this file directly, ---
# not when another file (like the tests) imports it.
if __name__ == "__main__":
    print(greet(name))
    print("Lessons done:", lessons_done)
    for thing in [name, lessons_done, coffee_level, is_learning]:
        print(describe(thing))
    print("A 135-minute outage lasted", minutes_to_hours(135))
