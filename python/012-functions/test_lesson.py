import unittest

from lesson import average, disk_alert, greet, min_max


class TestGreet(unittest.TestCase):
    def test_greets_by_name(self):
        self.assertEqual(greet("Kevin"), "Hello, Kevin!")

    def test_empty_name(self):
        self.assertEqual(greet(""), "Hello, !")


class TestDiskAlert(unittest.TestCase):
    def test_default_threshold_alert(self):
        self.assertEqual(disk_alert("web01", 95), "web01: ALERT (95% used)")

    def test_default_threshold_ok(self):
        self.assertEqual(disk_alert("web01", 89.4), "web01: OK (89% used)")

    def test_exactly_at_threshold_is_alert(self):
        self.assertEqual(disk_alert("web01", 90), "web01: ALERT (90% used)")

    def test_custom_threshold_keyword(self):
        self.assertEqual(disk_alert("db01", 72, threshold=70), "db01: ALERT (72% used)")


class TestAverage(unittest.TestCase):
    def test_average(self):
        self.assertEqual(average([120, 85, 240, 99]), 136.0)

    def test_empty_list_returns_zero(self):
        self.assertEqual(average([]), 0.0)

    def test_single_value(self):
        self.assertEqual(average([7]), 7.0)


class TestMinMax(unittest.TestCase):
    def test_returns_tuple(self):
        self.assertEqual(min_max([3, -1, 10, 4]), (-1, 10))

    def test_single_value(self):
        self.assertEqual(min_max([5]), (5, 5))

    def test_empty_raises(self):
        with self.assertRaises(ValueError):
            min_max([])


if __name__ == "__main__":
    unittest.main()
