import unittest

from lesson import disk_status, http_status_class, is_business_hours, should_page


class TestDiskStatus(unittest.TestCase):
    def test_ok(self):
        self.assertEqual(disk_status(42), "OK")

    def test_warning_starts_at_80(self):
        self.assertEqual(disk_status(79.9), "OK")
        self.assertEqual(disk_status(80), "WARNING")

    def test_critical_starts_at_95(self):
        self.assertEqual(disk_status(95), "CRITICAL")
        self.assertEqual(disk_status(100), "CRITICAL")

    def test_out_of_range_rejected(self):
        with self.assertRaises(ValueError):
            disk_status(101)
        with self.assertRaises(ValueError):
            disk_status(-1)


class TestHttpStatusClass(unittest.TestCase):
    def test_each_class(self):
        self.assertEqual(http_status_class(200), "success")
        self.assertEqual(http_status_class(301), "redirect")
        self.assertEqual(http_status_class(404), "client error")
        self.assertEqual(http_status_class(503), "server error")

    def test_boundaries(self):
        self.assertEqual(http_status_class(299), "success")
        self.assertEqual(http_status_class(400), "client error")
        self.assertEqual(http_status_class(599), "server error")

    def test_unknown(self):
        self.assertEqual(http_status_class(99), "unknown")
        self.assertEqual(http_status_class(600), "unknown")


class TestBusinessHours(unittest.TestCase):
    def test_weekday_inside(self):
        self.assertTrue(is_business_hours(9, 0))
        self.assertTrue(is_business_hours(16, 4))

    def test_edges_and_weekend(self):
        self.assertFalse(is_business_hours(17, 2))   # 17:00 is closing time
        self.assertFalse(is_business_hours(8, 2))
        self.assertFalse(is_business_hours(12, 5))   # Saturday
        self.assertFalse(is_business_hours(12, 6))   # Sunday


class TestShouldPage(unittest.TestCase):
    def test_critical_always_pages(self):
        self.assertTrue(should_page("critical", 3, 6))

    def test_case_insensitive(self):
        self.assertTrue(should_page("CRITICAL", 3, 6))

    def test_high_only_in_business_hours(self):
        self.assertTrue(should_page("high", 10, 1))
        self.assertFalse(should_page("high", 3, 5))

    def test_low_never_pages(self):
        self.assertFalse(should_page("low", 10, 1))


if __name__ == "__main__":
    unittest.main()
