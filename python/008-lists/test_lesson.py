import unittest

from lesson import add_unique, average, split_by_status, top_n


class TestAddUnique(unittest.TestCase):
    def test_adds_new_item(self):
        self.assertEqual(add_unique(["a"], "b"), ["a", "b"])

    def test_skips_duplicate(self):
        self.assertEqual(add_unique(["a", "b"], "a"), ["a", "b"])

    def test_changes_list_in_place(self):
        hosts = []
        add_unique(hosts, "web01")
        self.assertEqual(hosts, ["web01"])


class TestTopN(unittest.TestCase):
    def test_largest_first(self):
        self.assertEqual(top_n([5, 1, 9, 3], 2), [9, 5])

    def test_does_not_change_original(self):
        values = [3, 1, 2]
        top_n(values, 2)
        self.assertEqual(values, [3, 1, 2])

    def test_n_bigger_than_list(self):
        self.assertEqual(top_n([2, 7], 10), [7, 2])

    def test_zero_and_negative_n(self):
        self.assertEqual(top_n([1, 2], 0), [])
        with self.assertRaises(ValueError):
            top_n([1, 2], -1)


class TestAverage(unittest.TestCase):
    def test_simple_average(self):
        self.assertEqual(average([2, 4, 6]), 4)

    def test_fractional_result(self):
        self.assertAlmostEqual(average([1, 2]), 1.5)

    def test_empty_list_raises(self):
        with self.assertRaises(ValueError):
            average([])


class TestSplitByStatus(unittest.TestCase):
    def test_mixed_codes_keep_order(self):
        self.assertEqual(split_by_status([200, 404, 301, 500]), ([200, 301], [404, 500]))

    def test_empty_input(self):
        self.assertEqual(split_by_status([]), ([], []))

    def test_boundary_399_and_400(self):
        self.assertEqual(split_by_status([399, 400]), ([399], [400]))


if __name__ == "__main__":
    unittest.main()
