import unittest

from lesson import is_valid_ipv4, log_level, normalize_hostname, parse_key_value


class TestNormalizeHostname(unittest.TestCase):
    def test_trims_lowercases_and_drops_trailing_dot(self):
        self.assertEqual(normalize_hostname("  DB01.Corp.Local. \n"), "db01.corp.local")

    def test_already_clean(self):
        self.assertEqual(normalize_hostname("web01"), "web01")


class TestParseKeyValue(unittest.TestCase):
    def test_basic_pairs_with_spaces(self):
        self.assertEqual(parse_key_value("host=web01; port = 443"), {"host": "web01", "port": "443"})

    def test_skips_broken_and_empty_parts(self):
        self.assertEqual(parse_key_value("a=1;;broken; =x"), {"a": "1"})

    def test_value_can_contain_equals(self):
        self.assertEqual(parse_key_value("query=a=b"), {"query": "a=b"})

    def test_empty_string(self):
        self.assertEqual(parse_key_value(""), {})


class TestIsValidIpv4(unittest.TestCase):
    def test_valid_addresses(self):
        self.assertTrue(is_valid_ipv4("192.168.1.10"))
        self.assertTrue(is_valid_ipv4(" 0.0.0.0 "))
        self.assertTrue(is_valid_ipv4("255.255.255.255"))

    def test_invalid_addresses(self):
        for bad in ["10.0.0.256", "1.2.3", "1.2.3.4.5", "a.b.c.d", "1..2.3", "", "-1.2.3.4"]:
            with self.subTest(bad=bad):
                self.assertFalse(is_valid_ipv4(bad))


class TestLogLevel(unittest.TestCase):
    def test_level_with_colon_and_lowercase(self):
        self.assertEqual(log_level("error: disk full"), "ERROR")

    def test_leading_spaces(self):
        self.assertEqual(log_level("   WARN cpu high"), "WARN")

    def test_blank_line(self):
        self.assertEqual(log_level("   \n"), "UNKNOWN")


if __name__ == "__main__":
    unittest.main()
