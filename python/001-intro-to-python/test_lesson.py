import unittest

from lesson import describe, greet, minutes_to_hours


class TestGreet(unittest.TestCase):
    def test_greets_by_name(self):
        self.assertEqual(greet("Kevin"), "Hello, Kevin! Welcome to Python.")

    def test_empty_name_still_works(self):
        self.assertEqual(greet(""), "Hello, ! Welcome to Python.")


class TestDescribe(unittest.TestCase):
    def test_basic_types(self):
        self.assertEqual(describe(42), "42 has type int")
        self.assertEqual(describe(0.5), "0.5 has type float")
        self.assertEqual(describe(True), "True has type bool")

    def test_strings_show_quotes(self):
        self.assertEqual(describe("hi"), "'hi' has type str")

    def test_none(self):
        self.assertEqual(describe(None), "None has type NoneType")


class TestMinutesToHours(unittest.TestCase):
    def test_hours_and_minutes(self):
        self.assertEqual(minutes_to_hours(135), "2h 15m")

    def test_under_an_hour_and_zero(self):
        self.assertEqual(minutes_to_hours(45), "0h 45m")
        self.assertEqual(minutes_to_hours(0), "0h 0m")

    def test_exact_hours(self):
        self.assertEqual(minutes_to_hours(120), "2h 0m")

    def test_negative_raises(self):
        with self.assertRaises(ValueError):
            minutes_to_hours(-5)


if __name__ == "__main__":
    unittest.main()
