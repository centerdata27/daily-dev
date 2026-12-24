import unittest

from lesson import format_row, mask_secret, shorten, usage_line


class TestShorten(unittest.TestCase):
    def test_short_text_unchanged(self):
        self.assertEqual(shorten("disk full", 20), "disk full")

    def test_exact_width_unchanged(self):
        self.assertEqual(shorten("abcde", 5), "abcde")

    def test_long_text_cut_with_dots(self):
        result = shorten("Server web-01 is down", 10)
        self.assertEqual(result, "Server ...")
        self.assertEqual(len(result), 10)

    def test_width_too_small(self):
        with self.assertRaises(ValueError):
            shorten("hello", 2)


class TestMaskSecret(unittest.TestCase):
    def test_keeps_last_four(self):
        self.assertEqual(mask_secret("password1234"), "********1234")

    def test_custom_visible(self):
        self.assertEqual(mask_secret("abcdef", visible=2), "****ef")

    def test_short_secret_fully_hidden(self):
        self.assertEqual(mask_secret("abc"), "***")
        self.assertEqual(mask_secret(""), "")


class TestFormatRow(unittest.TestCase):
    def test_layout(self):
        self.assertEqual(format_row("web-01", "UP", 12.345), "web-01        UP      12.3 ms")

    def test_rows_line_up(self):
        a = format_row("a", "UP", 1)
        b = format_row("db-primary", "DOWN", 250.75)
        self.assertEqual(len(a), len(b))


class TestUsageLine(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(usage_line("disk", 45.5, 100), "disk: 45.5/100.0 GB (45.5%)")

    def test_rounding(self):
        self.assertEqual(usage_line("mem", 2, 3), "mem: 2.0/3.0 GB (66.7%)")

    def test_zero_total_rejected(self):
        with self.assertRaises(ValueError):
            usage_line("disk", 1, 0)


if __name__ == "__main__":
    unittest.main()
