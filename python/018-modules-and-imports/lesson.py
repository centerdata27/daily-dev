"""Lesson 018 · Modules & imports

A module is just a .py file full of code you can reuse. Python ships with
hundreds of them (the "standard library"), and every file you write is a
module too: test_lesson.py does `from lesson import ...` to use this file.

Four ways to import:
    import math                  -> use it as math.ceil(...)
    from math import ceil        -> use it as ceil(...)
    import statistics as stats   -> give it a shorter nickname
    importlib.import_module("x") -> import by name while the program runs

Imports go at the top of the file, standard library first.
"""
import importlib                 # import a module whose name is in a string
import math                      # the whole module: call math.ceil, math.sqrt, ...
import statistics as stats       # a nickname, so we can type stats.median
from random import Random        # just one name from the module

GB = 1024 ** 3  # a module-level constant; other files could import it too


def bytes_to_gb_rounded_up(num_bytes: int) -> int:
    """Return how many whole GB you need to store num_bytes (rounded UP)."""
    if num_bytes < 0:
        raise ValueError("num_bytes can't be negative")
    # math.ceil rounds up: 1.01 GB of data still needs a 2 GB slot
    return math.ceil(num_bytes / GB)


def median_latency(ms_values: list[float]) -> float:
    """Return the middle ping time. Raises ValueError for an empty list."""
    if not ms_values:
        raise ValueError("need at least one measurement")
    # median ignores one crazy spike better than an average does
    return float(stats.median(ms_values))


def pick_server(servers: list[str], seed: int) -> str:
    """Pick a 'random' server. The same seed always gives the same pick."""
    if not servers:
        raise ValueError("no servers to pick from")
    rng = Random(seed)  # we imported the Random class directly, no "random." prefix
    return rng.choice(servers)


def module_has(module_name: str, attribute: str) -> bool:
    """True if the module can be imported AND has that attribute.

    Handy in scripts that must run on machines where a module may be missing.
    """
    try:
        module = importlib.import_module(module_name)
    except ModuleNotFoundError:  # lesson 016: catch the specific error
        return False
    return hasattr(module, attribute)


# Every module has a built-in variable called __name__.
#   - Run this file directly:  __name__ == "__main__"  -> the demo below runs
#   - Import it from another file: __name__ == "lesson" -> the demo is skipped
# That's why tests can import this file without printing anything.
if __name__ == "__main__":
    print("This module is called:", __name__)
    print("50 GB + 1 byte needs", bytes_to_gb_rounded_up(50 * GB + 1), "GB")
    print("Median of [12, 15, 11, 480, 14] ms:", median_latency([12, 15, 11, 480, 14]))
    print("Seed 7 picks:", pick_server(["web01", "web02", "web03"], seed=7))
    print("math has sqrt?", module_has("math", "sqrt"))
    print("Is 'not_a_real_module' installed?", module_has("not_a_real_module", "x"))
    print("Where does math come from? ->", math.__name__, "| pi =", round(math.pi, 4))
