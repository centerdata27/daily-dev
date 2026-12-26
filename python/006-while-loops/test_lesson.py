import unittest

from lesson import attempts_until_up, backoff_delays, count_digits, countdown


class TestCountdown(unittest.TestCase):
    def test_counts_down_to_one(self):
        self.assertEqual(countdown(3), [3, 2, 1])

    def test_zero_and_negative_give_empty_list(self):
        self.assertEqual(countdown(0), [])
        self.assertEqual(countdown(-4), [])


class TestBackoffDelays(unittest.TestCase):
    def test_doubles_until_limit(self):
        self.assertEqual(backoff_delays(1, 30), [1, 2, 4, 8, 16])

    def test_limit_is_inclusive(self):
        self.assertEqual(backoff_delays(2, 16), [2, 4, 8, 16])

    def test_first_above_limit_gives_empty_list(self):
        self.assertEqual(backoff_delays(50, 10), [])

    def test_zero_first_rejected_instead_of_looping_forever(self):
        with self.assertRaises(ValueError):
            backoff_delays(0, 10)


class TestAttemptsUntilUp(unittest.TestCase):
    def test_finds_first_success(self):
        self.assertEqual(attempts_until_up([False, False, True], 5), 3)

    def test_success_on_first_try(self):
        self.assertEqual(attempts_until_up([True, False], 3), 1)

    def test_gives_up_after_max_attempts(self):
        self.assertEqual(attempts_until_up([False, False, True], 2), -1)

    def test_no_checks_or_never_up(self):
        self.assertEqual(attempts_until_up([], 3), -1)
        self.assertEqual(attempts_until_up([False, False], 10), -1)


class TestCountDigits(unittest.TestCase):
    def test_zero_has_one_digit(self):
        self.assertEqual(count_digits(0), 1)

    def test_boundaries(self):
        self.assertEqual(count_digits(9), 1)
        self.assertEqual(count_digits(10), 2)
        self.assertEqual(count_digits(2026), 4)

    def test_negative_ignores_sign(self):
        self.assertEqual(count_digits(-45), 2)


if __name__ == "__main__":
    unittest.main()
