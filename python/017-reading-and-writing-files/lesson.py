"""Lesson 017 · Reading & writing files

Scripts become useful when they can save results and read input from disk.
The built-in open() gives you a file object. Always use it inside a `with`
block: Python closes the file for you, even if an error happens halfway.

File modes (the second argument to open):
    "r"  read  (the default; error if the file does not exist)
    "w"  write (creates the file, or WIPES it if it already exists)
    "a"  append (creates the file, or adds to the end of it)

Always pass encoding="utf-8" so your script behaves the same on every OS.
"""
import os
import tempfile


def write_lines(path: str, lines: list[str]) -> int:
    """Write each item as its own line (overwriting the file). Return the count."""
    with open(path, "w", encoding="utf-8") as f:
        for line in lines:
            f.write(line + "\n")  # write() does NOT add a newline for you
    return len(lines)


def append_line(path: str, line: str) -> None:
    """Add one line to the end of a file, creating it if needed (like a log)."""
    with open(path, "a", encoding="utf-8") as f:
        f.write(line + "\n")


def read_config_lines(path: str) -> list[str]:
    """Return the useful lines of a file: stripped, no blanks, no # comments."""
    useful = []
    with open(path, encoding="utf-8") as f:  # "r" is the default mode
        for raw in f:  # looping over a file gives one line at a time (memory friendly)
            line = raw.strip()  # removes the trailing "\n" and extra spaces
            if line and not line.startswith("#"):
                useful.append(line)
    return useful


def count_matches(path: str, word: str) -> int:
    """Count lines that contain `word` (case-insensitive). Missing file -> 0."""
    try:
        with open(path, encoding="utf-8") as f:
            return sum(1 for line in f if word.lower() in line.lower())
    except FileNotFoundError:  # from lesson 016: catch the specific error
        return 0


if __name__ == "__main__":
    # A temporary folder is deleted automatically, so the demo leaves no mess.
    with tempfile.TemporaryDirectory() as folder:
        hosts = os.path.join(folder, "hosts.txt")
        log = os.path.join(folder, "app.log")

        count = write_lines(hosts, ["# servers to check", "web01", "", "db01", "  cache01  "])
        print(f"Wrote {count} lines to hosts.txt")
        print("Useful lines:", read_config_lines(hosts))

        # read() returns the whole file as ONE string, handy for small files
        with open(hosts, encoding="utf-8") as f:
            print("Raw file size:", len(f.read()), "characters")

        append_line(log, "INFO service started")
        append_line(log, "ERROR disk full on /var")
        append_line(log, "error retrying backup")
        print("Error lines in app.log:", count_matches(log, "error"))
        print("Missing file gives:", count_matches(os.path.join(folder, "nope.log"), "error"))
