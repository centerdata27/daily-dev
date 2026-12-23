"""Run the tests for every Python lesson in this folder.

Each lesson has its own lesson.py, so every folder runs in a separate
process to keep the modules from clashing.

    python3 python/run_tests.py
"""
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main() -> int:
    lessons = sorted(p for p in HERE.iterdir() if p.is_dir() and any(p.glob("test_*.py")))
    failed = []
    for folder in lessons:
        print(f"== {folder.name}")
        result = subprocess.run(
            [sys.executable, "-m", "unittest", "discover", "-s", str(folder), "-t", str(folder)]
        )
        if result.returncode != 0:
            failed.append(folder.name)
    print(f"\n{len(lessons) - len(failed)}/{len(lessons)} lessons passed")
    if failed:
        print("Failed:", ", ".join(failed))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
