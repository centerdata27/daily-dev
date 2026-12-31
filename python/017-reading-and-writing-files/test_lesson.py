import os
import tempfile
import unittest

from lesson import append_line, count_matches, read_config_lines, write_lines


class FileTestCase(unittest.TestCase):
    """Gives every test its own empty temporary folder."""

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.folder = self._tmp.name

    def tearDown(self):
        self._tmp.cleanup()

    def path(self, name):
        return os.path.join(self.folder, name)


class TestWriteLines(FileTestCase):
    def test_writes_one_line_per_item(self):
        p = self.path("out.txt")
        self.assertEqual(write_lines(p, ["a", "b"]), 2)
        with open(p, encoding="utf-8") as f:
            self.assertEqual(f.read(), "a\nb\n")

    def test_overwrites_existing_file(self):
        p = self.path("out.txt")
        write_lines(p, ["old", "stuff"])
        write_lines(p, ["new"])
        with open(p, encoding="utf-8") as f:
            self.assertEqual(f.read(), "new\n")

    def test_empty_list_makes_empty_file(self):
        p = self.path("empty.txt")
        self.assertEqual(write_lines(p, []), 0)
        self.assertEqual(os.path.getsize(p), 0)


class TestAppendLine(FileTestCase):
    def test_creates_then_appends(self):
        p = self.path("app.log")
        append_line(p, "first")
        append_line(p, "second")
        with open(p, encoding="utf-8") as f:
            self.assertEqual(f.read().splitlines(), ["first", "second"])


class TestReadConfigLines(FileTestCase):
    def test_skips_blanks_and_comments_and_strips(self):
        p = self.path("hosts.txt")
        write_lines(p, ["# comment", "web01", "", "   ", "  db01  "])
        self.assertEqual(read_config_lines(p), ["web01", "db01"])

    def test_unicode_round_trip(self):
        p = self.path("names.txt")
        write_lines(p, ["café-server", "Núñez"])
        self.assertEqual(read_config_lines(p), ["café-server", "Núñez"])

    def test_missing_file_raises(self):
        with self.assertRaises(FileNotFoundError):
            read_config_lines(self.path("missing.txt"))


class TestCountMatches(FileTestCase):
    def test_case_insensitive_count(self):
        p = self.path("app.log")
        write_lines(p, ["INFO ok", "ERROR one", "error two", "warn"])
        self.assertEqual(count_matches(p, "Error"), 2)

    def test_missing_file_is_zero(self):
        self.assertEqual(count_matches(self.path("nope.log"), "error"), 0)


if __name__ == "__main__":
    unittest.main()
