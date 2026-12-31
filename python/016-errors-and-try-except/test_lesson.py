import unittest

from lesson import lookup, require_positive, safe_ratio, to_port


class TestToPort(unittest.TestCase):
    def test_valid_port_with_spaces(self):
        self.assertEqual(to_port(" 443 "), 443)

    def test_not_a_number_gives_none(self):
        self.assertIsNone(to_port("http"))

    def test_out_of_range_gives_none(self):
        self.assertIsNone(to_port("0"))
        self.assertIsNone(to_port("65536"))

    def test_edges_are_allowed(self):
        self.assertEqual(to_port("1"), 1)
        self.assertEqual(to_port("65535"), 65535)


class TestSafeRatio(unittest.TestCase):
    def test_normal_division(self):
        self.assertEqual(safe_ratio(3, 4), 0.75)

    def test_zero_total_returns_zero(self):
        self.assertEqual(safe_ratio(5, 0), 0.0)


class TestLookup(unittest.TestCase):
    def test_existing_key_as_text(self):
        self.assertEqual(lookup({"port": 22}, "port"), "22")

    def test_missing_key(self):
        self.assertEqual(lookup({}, "host"), "missing: host")

    def test_not_a_dict(self):
        self.assertEqual(lookup(None, "host"), "config is not a dictionary")


class TestRequirePositive(unittest.TestCase):
    def test_positive_passes_through(self):
        self.assertEqual(require_positive("retries", 3), 3)

    def test_zero_and_negative_raise(self):
        with self.assertRaises(ValueError):
            require_positive("retries", 0)
        with self.assertRaisesRegex(ValueError, "timeout must be positive"):
            require_positive("timeout", -5)


if __name__ == "__main__":
    unittest.main()
