import unittest

from lesson import count_words, invert, lookup_port, merge_config


class TestCountWords(unittest.TestCase):
    def test_counts_repeats(self):
        self.assertEqual(count_words(["ok", "fail", "ok"]), {"ok": 2, "fail": 1})

    def test_empty_list(self):
        self.assertEqual(count_words([]), {})

    def test_case_sensitive(self):
        self.assertEqual(count_words(["OK", "ok"]), {"OK": 1, "ok": 1})


class TestLookupPort(unittest.TestCase):
    def test_found(self):
        self.assertEqual(lookup_port({"ssh": 22}, "ssh"), 22)

    def test_missing_uses_default(self):
        self.assertEqual(lookup_port({"ssh": 22}, "ftp"), -1)

    def test_custom_default(self):
        self.assertEqual(lookup_port({}, "dns", default=53), 53)


class TestInvert(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(invert({"web01": "10.0.0.5"}), {"10.0.0.5": "web01"})

    def test_empty(self):
        self.assertEqual(invert({}), {})

    def test_duplicate_values_raise(self):
        with self.assertRaises(ValueError):
            invert({"a": "same", "b": "same"})


class TestMergeConfig(unittest.TestCase):
    def test_override_wins(self):
        merged = merge_config({"level": "info", "region": "us"}, {"level": "debug"})
        self.assertEqual(merged, {"level": "debug", "region": "us"})

    def test_adds_new_keys(self):
        self.assertEqual(merge_config({}, {"x": "1"}), {"x": "1"})

    def test_inputs_not_modified(self):
        defaults = {"level": "info"}
        merge_config(defaults, {"level": "debug"})
        self.assertEqual(defaults, {"level": "info"})


if __name__ == "__main__":
    unittest.main()
