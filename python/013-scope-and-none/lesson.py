"""Lesson 013 · Scope & None

Run this file:   python3 python/013-scope-and-none/lesson.py

SCOPE is "where a name can be seen". A variable created inside a function
is LOCAL: it exists only while that function runs. A variable created at
the top of the file is GLOBAL: every function can read it.

None is Python's "no value here" object. Functions with no return give
None, and we often return None on purpose to mean "not found".
"""

# --- 1. Global vs local. ---
MAX_RETRIES = 3   # global (ALL_CAPS = a constant: read it, don't change it)


def retry_message(attempt: int) -> str:
    """Return a retry status line. Reads the global MAX_RETRIES."""
    left = MAX_RETRIES - attempt   # `left` is LOCAL to this function
    return f"attempt {attempt}/{MAX_RETRIES}, {left} left"
# After the call, `left` is gone: print(left) here -> NameError.


# --- 2. Same name, different scopes = different variables. ---
status = "global status"


def shadow_demo() -> str:
    status = "local status"   # a NEW local variable; the global is untouched
    return status


# --- 3. The `global` keyword (works, but use it rarely). ---
error_count = 0


def record_error_global() -> None:
    global error_count        # "I mean the global one, not a new local"
    error_count += 1
# Better habit: pass values in and RETURN the new value (see count_errors).


def count_errors(lines: list[str], start: int = 0) -> int:
    """Return start + how many lines contain 'ERROR'. No globals needed."""
    total = start
    for line in lines:
        if "ERROR" in line:
            total += 1
    return total


# --- 4. Returning None to mean "not found". ---
def find_ip(hosts: dict[str, str], name: str) -> str | None:
    """Return the IP for a hostname, or None if it isn't known."""
    return hosts.get(name)    # dict.get gives None for a missing key


def describe_ip(ip: str | None) -> str:
    """Turn a possibly-missing IP into readable text."""
    if ip is None:            # check None with `is`, not ==
        return "unknown host"
    return f"IP {ip}"


# --- 5. None as a safe default (the mutable-default trap). ---
# def add_tag(tag, tags=[]):  <- BAD: that one list is shared by every call
def add_tag(tag: str, tags: list[str] | None = None) -> list[str]:
    """Return a list with tag added. A fresh list is made each call."""
    if tags is None:
        tags = []
    tags.append(tag)
    return tags


if __name__ == "__main__":
    print(retry_message(1))

    print(shadow_demo(), "|", status)        # local status | global status

    record_error_global()
    record_error_global()
    print("global error_count:", error_count)  # 2

    logs = ["INFO boot", "ERROR disk full", "WARN cpu", "ERROR timeout"]
    print("errors:", count_errors(logs))

    hosts = {"web01": "10.0.0.5", "db01": "10.0.0.9"}
    print("web01 ->", describe_ip(find_ip(hosts, "web01")))
    print("mail01 ->", describe_ip(find_ip(hosts, "mail01")))

    print(add_tag("prod"), add_tag("dev"))   # ['prod'] ['dev'], not shared
    print("print() returns:", print("hi"))   # a function with no return -> None
