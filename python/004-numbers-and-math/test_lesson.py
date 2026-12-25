import unittest

from lesson import allowed_downtime_minutes, bytes_to_gib, format_duration, racks_needed


class TestFormatDuration(unittest.TestCase):
    def test_hours_minutes_seconds(self):
        self.assertEqual(format_duration(7509), "2h 05m 09s")

    def test_zero(self):
        self.assertEqual(format_duration(0), "0h 00m 00s")

    def test_more_than_a_day(self):
        self.assertEqual(format_duration(90061), "25h 01m 01s")

    def test_negative_rejected(self):
        with self.assertRaises(ValueError):
            format_duration(-1)


class TestRacksNeeded(unittest.TestCase):
    def test_rounds_up(self):
        self.assertEqual(racks_needed(42, 16), 3)

    def test_exact_fit(self):
        self.assertEqual(racks_needed(32, 16), 2)

    def test_no_servers(self):
        self.assertEqual(racks_needed(0, 16), 0)

    def test_bad_rack_size(self):
        with self.assertRaises(ValueError):
            racks_needed(10, 0)


class TestBytesToGib(unittest.TestCase):
    def test_one_gib(self):
        self.assertEqual(bytes_to_gib(1024 ** 3), 1.0)

    def test_rounds_to_two_decimals(self):
        self.assertEqual(bytes_to_gib(1_500_000_000), 1.4)

    def test_returns_float(self):
        self.assertIsInstance(bytes_to_gib(0), float)


class TestAllowedDowntime(unittest.TestCase):
    def test_three_nines(self):
        self.assertEqual(allowed_downtime_minutes(99.9), 43.2)

    def test_custom_days(self):
        self.assertEqual(allowed_downtime_minutes(99.0, days=7), 100.8)

    def test_perfect_sla(self):
        self.assertEqual(allowed_downtime_minutes(100), 0.0)

    def test_out_of_range(self):
        with self.assertRaises(ValueError):
            allowed_downtime_minutes(101)


if __name__ == "__main__":
    unittest.main()
