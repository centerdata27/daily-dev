"""Lesson 006 · while loops

Run this file:   python3 python/006-while-loops/lesson.py

A while loop repeats a block of code AS LONG AS its condition is True.
Each pass is called an "iteration". The loop must change something each
time, or the condition never becomes False and the loop runs forever.
"""

# --- 1. The basic shape: condition, body, and a change that ends the loop. ---
n = 3
while n > 0:          # checked BEFORE every pass
    n = n - 1         # same as n -= 1; without this line the loop never stops
# after the loop, n is 0 (the condition finally became False)

# --- 2. break leaves the loop early; continue skips to the next check. ---
attempt = 0
while True:           # "loop forever"... until a break
    attempt += 1
    if attempt == 2:
        continue      # skip the rest of this pass, go back to the top
    if attempt >= 4:
        break         # jump out of the loop completely
# attempt is now 4

# Tip: if a script ever gets stuck in an endless loop, press Ctrl+C to stop it.


def countdown(start: int) -> list[int]:
    """Return the numbers from start down to 1, e.g. 3 -> [3, 2, 1]."""
    numbers = []              # an empty list (lists get their own lesson soon)
    while start > 0:
        numbers.append(start)  # add the number to the end of the list
        start -= 1
    return numbers            # start <= 0 -> the loop never runs -> []


def backoff_delays(first: int, limit: int) -> list[int]:
    """Retry delays that double each time while they stay <= limit.

    backoff_delays(1, 30) -> [1, 2, 4, 8, 16]
    """
    if first <= 0:
        # 0 * 2 is still 0, so the loop below would never end. Refuse it.
        raise ValueError("first must be greater than 0")
    delays = []
    delay = first
    while delay <= limit:
        delays.append(delay)
        delay *= 2
    return delays


def attempts_until_up(checks: list[bool], max_attempts: int) -> int:
    """Return the attempt number (1, 2, ...) of the first True health check.

    Gives up and returns -1 if nothing passes within max_attempts
    or the list of checks runs out.
    """
    attempt = 0
    while attempt < max_attempts and attempt < len(checks):
        if checks[attempt]:   # checks[0] is the first item
            return attempt + 1   # return also ends the loop (and the function)
        attempt += 1
    return -1


def count_digits(number: int) -> int:
    """How many digits a whole number has: 0 -> 1, 2026 -> 4, -45 -> 2."""
    number = abs(number)      # ignore the minus sign
    digits = 1
    while number >= 10:
        number //= 10         # chop off the last digit (floor division from lesson 004)
        digits += 1
    return digits


if __name__ == "__main__":
    print(f"after the countdown loop n = {n}; after break/continue attempt = {attempt}")
    print("countdown(5):", countdown(5))
    print("backoff_delays(1, 30):", backoff_delays(1, 30))
    print("backoff_delays(5, 60):", backoff_delays(5, 60))
    pings = [False, False, True, True]
    print(f"server came up on attempt {attempts_until_up(pings, 5)} of {pings}")
    print("gave up after 2 tries ->", attempts_until_up(pings, 2))
    print("digits in 2026:", count_digits(2026), "| digits in -45:", count_digits(-45))
