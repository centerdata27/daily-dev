import unittest

from lesson import clean_hosts, flatten, high_usage, squares


class TestSquares(unittest.TestCase):
    def test_small_range(self):
        self.assertEqual(squares(4), [1, 4, 9, 16])

    def test_zero_gives_empty_list(self):
        self.assertEqual(squares(0), [])


class TestHighUsage(unittest.TestCase):
    def test_default_threshold_includes_exactly_90(self):
        disks = {"/": 72, "/var": 95, "/home": 90}
        self.assertEqual(high_usage(disks), ["/home", "/var"])

    def test_custom_threshold(self):
        self.assertEqual(high_usage({"/": 50, "/data": 60}, threshold=55), ["/data"])

    def test_nothing_over_threshold(self):
        self.assertEqual(high_usage({"/": 10}), [])

    def test_empty_dict(self):
        self.assertEqual(high_usage({}), [])


class TestCleanHosts(unittest.TestCase):
    def test_strips_lowercases_and_skips_blanks_and_comments(self):
        raw = ["# web tier", " WEB01 ", "", "   ", "DB01\n"]
        self.assertEqual(clean_hosts(raw), ["web01", "db01"])

    def test_indented_comment_is_skipped(self):
        self.assertEqual(clean_hosts(["   # old box", "app01"]), ["app01"])

    def test_original_list_is_not_changed(self):
        raw = [" A "]
        clean_hosts(raw)
        self.assertEqual(raw, [" A "])


class TestFlatten(unittest.TestCase):
    def test_keeps_order(self):
        self.assertEqual(flatten([["a", "b"], ["c"]]), ["a", "b", "c"])

    def test_empty_groups(self):
        self.assertEqual(flatten([[], [], ["x"]]), ["x"])
        self.assertEqual(flatten([]), [])


if __name__ == "__main__":
    unittest.main()
