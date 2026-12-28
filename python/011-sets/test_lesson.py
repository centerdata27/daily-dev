import unittest

from lesson import compare_groups, has_duplicates, missing_hosts, unique_sorted


class TestUniqueSorted(unittest.TestCase):
    def test_removes_duplicates_and_sorts(self):
        self.assertEqual(unique_sorted(["b", "a", "b", "c", "a"]), ["a", "b", "c"])

    def test_empty_list(self):
        self.assertEqual(unique_sorted([]), [])

    def test_case_matters(self):
        self.assertEqual(unique_sorted(["Web", "web"]), ["Web", "web"])


class TestMissingHosts(unittest.TestCase):
    def test_finds_missing(self):
        self.assertEqual(missing_hosts({"web01", "web02", "db01"}, {"web01", "db01"}), ["web02"])

    def test_nothing_missing(self):
        self.assertEqual(missing_hosts({"web01"}, {"web01", "extra"}), [])

    def test_nothing_running(self):
        self.assertEqual(missing_hosts({"b", "a"}, set()), ["a", "b"])


class TestHasDuplicates(unittest.TestCase):
    def test_with_duplicate(self):
        self.assertTrue(has_duplicates(["kevin", "ana", "kevin"]))

    def test_all_unique(self):
        self.assertFalse(has_duplicates(["kevin", "ana"]))

    def test_empty(self):
        self.assertFalse(has_duplicates([]))


class TestCompareGroups(unittest.TestCase):
    def test_overlap(self):
        result = compare_groups({"22", "80", "443"}, {"22", "443", "3389"})
        self.assertEqual(result, {"both": ["22", "443"], "only_a": ["80"], "only_b": ["3389"]})

    def test_identical(self):
        self.assertEqual(compare_groups({"x"}, {"x"}), {"both": ["x"], "only_a": [], "only_b": []})

    def test_both_empty(self):
        self.assertEqual(compare_groups(set(), set()), {"both": [], "only_a": [], "only_b": []})


if __name__ == "__main__":
    unittest.main()
