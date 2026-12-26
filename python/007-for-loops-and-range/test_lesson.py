import unittest

from lesson import count_errors, first_error_line, host_ips, sum_between


class TestSumBetween(unittest.TestCase):
    def test_small_range_includes_stop(self):
        self.assertEqual(sum_between(1, 5), 15)

    def test_one_to_one_hundred(self):
        self.assertEqual(sum_between(1, 100), 5050)

    def test_same_start_and_stop(self):
        self.assertEqual(sum_between(7, 7), 7)

    def test_start_after_stop_adds_nothing(self):
        self.assertEqual(sum_between(10, 1), 0)

    def test_negative_numbers(self):
        self.assertEqual(sum_between(-3, 3), 0)


class TestHostIps(unittest.TestCase):
    def test_builds_inclusive_block(self):
        self.assertEqual(host_ips("10.0.0", 5, 7), ["10.0.0.5", "10.0.0.6", "10.0.0.7"])

    def test_single_host(self):
        self.assertEqual(host_ips("192.168.1", 1, 1), ["192.168.1.1"])

    def test_backwards_range_is_empty(self):
        self.assertEqual(host_ips("10.0.0", 9, 3), [])

    def test_out_of_range_host_rejected(self):
        with self.assertRaises(ValueError):
            host_ips("10.0.0", 250, 256)


class TestCountErrors(unittest.TestCase):
    def test_counts_4xx_and_5xx(self):
        self.assertEqual(count_errors([200, 404, 500, 301, 403]), 3)

    def test_empty_list(self):
        self.assertEqual(count_errors([]), 0)

    def test_399_is_not_an_error_but_400_is(self):
        self.assertEqual(count_errors([399, 400]), 1)


class TestFirstErrorLine(unittest.TestCase):
    def test_line_numbers_start_at_one(self):
        self.assertEqual(first_error_line([200, 301, 502, 404]), 3)

    def test_error_on_first_line(self):
        self.assertEqual(first_error_line([500]), 1)

    def test_no_errors_returns_minus_one(self):
        self.assertEqual(first_error_line([200, 204, 301]), -1)
        self.assertEqual(first_error_line([]), -1)


if __name__ == "__main__":
    unittest.main()
