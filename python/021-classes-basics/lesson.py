"""Lesson 021: Classes basics - bundle data and the functions that use it.

Run me:  python3 python/021-classes-basics/lesson.py
"""


# 1) A class is a blueprint. Each object made from it is an "instance".
#    __init__ runs when you create one; `self` is the instance being built.
class Server:
    """A server we want to track: a name, how many CPU cores, and whether it is up."""

    # A CLASS attribute is shared by every Server.
    default_port = 22

    def __init__(self, name: str, cores: int = 2) -> None:
        # INSTANCE attributes belong to one object only.
        if cores < 1:
            raise ValueError("cores must be at least 1")
        self.name = name
        self.cores = cores
        self.is_up = True
        self.incidents: list[str] = []  # each server gets its OWN new list

    # 2) A method is a function defined inside the class. Its first parameter is self.
    def mark_down(self, reason: str) -> None:
        """Record an outage: flip is_up to False and remember why."""
        self.is_up = False
        self.incidents.append(reason)

    def mark_up(self) -> None:
        """Bring the server back. Past incidents are kept."""
        self.is_up = True

    def status(self) -> str:
        """Return a one-line status like 'web01: UP (2 cores, 0 incidents)'."""
        state = "UP" if self.is_up else "DOWN"
        count = len(self.incidents)
        word = "incident" if count == 1 else "incidents"
        return f"{self.name}: {state} ({self.cores} cores, {count} {word})"

    # 3) __repr__ controls how the object looks when printed in a list or the REPL.
    def __repr__(self) -> str:
        return f"Server({self.name!r}, cores={self.cores})"


# 4) Classes work well with the functions you already know.
def count_up(servers: list[Server]) -> int:
    """Return how many servers in the list are currently up."""
    return sum(1 for s in servers if s.is_up)


def total_cores(servers: list[Server]) -> int:
    """Return the total number of CPU cores across all servers."""
    return sum(s.cores for s in servers)


if __name__ == "__main__":
    web = Server("web01")             # cores uses its default, 2
    db = Server("db01", cores=8)      # two separate objects, same blueprint
    fleet = [web, db]

    print(fleet)                      # uses __repr__
    db.mark_down("disk full")         # a method changes only THIS object
    print(web.status())
    print(db.status())
    print("Up:", count_up(fleet), "of", len(fleet))
    print("Total cores:", total_cores(fleet))
    print("SSH port for every server:", Server.default_port)
    db.mark_up()
    print("After fix ->", db.status())
