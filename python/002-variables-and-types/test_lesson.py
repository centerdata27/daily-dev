import unittest

from lesson import is_truthy, parse_bool, parse_port, to_number


class TestIsTruthy(unittest.TestCase):
    def test_falsy_values(self):
        for value in [0, 0.0, "", [], None, False]:
            self.assertFalse(is_truthy(value), value)

    def test_text_zero_and_false_are_truthy(self):
        self.assertTrue(is_truthy("0"))
        self.assertTrue(is_truthy("False"))
        self.assertTrue(is_truthy([0]))


class TestParsePort(unittest.TestCase):
    def test_converts_text_to_int(self):
        self.assertEqual(parse_port("443"), 443)
        self.assertIsInstance(parse_port("443"), int)

    def test_ignores_surrounding_spaces(self):
        self.assertEqual(parse_port(" 22 "), 22)

    def test_edges_of_range(self):
        self.assertEqual(parse_port("1"), 1)
        self.assertEqual(parse_port("65535"), 65535)

    def test_out_of_range_and_bad_text(self):
        for bad in ["0", "65536", "-80", "http", "80.5"]:
            with self.assertRaises(ValueError, msg=bad):
                parse_port(bad)


class TestParseBool(unittest.TestCase):
    def test_true_words_any_case(self):
        for word in ["true", "YES", " on ", "1"]:
            self.assertIs(parse_bool(word), True)

    def test_false_words_and_empty(self):
        for word in ["false", "No", "OFF", "0", "", "   "]:
            self.assertIs(parse_bool(word), False)

    def test_unknown_word_raises(self):
        with self.assertRaises(ValueError):
            parse_bool("maybe")


class TestToNumber(unittest.TestCase):
    def test_int_and_float(self):
        self.assertEqual(to_number("42"), 42)
        self.assertIsInstance(to_number("42"), int)
        self.assertEqual(to_number(" 42.5 "), 42.5)
        self.assertIsInstance(to_number("42.5"), float)

    def test_scientific_and_negative(self):
        self.assertEqual(to_number("1e3"), 1000.0)
        self.assertEqual(to_number("-7"), -7)

    def test_bad_text_raises(self):
        with self.assertRaises(ValueError):
            to_number("ten")


if __name__ == "__main__":
    unittest.main()
