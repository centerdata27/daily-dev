import unittest

import lesson
from lesson import add_tag, count_errors, describe_ip, find_ip, retry_message, shadow_demo


class TestScope(unittest.TestCase):
    def test_retry_message_reads_global(self):
        self.assertEqual(retry_message(1), "attempt 1/3, 2 left")

    def test_shadow_does_not_change_global(self):
        self.assertEqual(shadow_demo(), "local status")
        self.assertEqual(lesson.status, "global status")

    def test_global_keyword_changes_global(self):
        before = lesson.error_count
        lesson.record_error_global()
        self.assertEqual(lesson.error_count, before + 1)


class TestCountErrors(unittest.TestCase):
    def test_counts_error_lines(self):
        self.assertEqual(count_errors(["ERROR a", "INFO b", "ERROR c"]), 2)

    def test_empty_list(self):
        self.assertEqual(count_errors([]), 0)

    def test_start_value(self):
        self.assertEqual(count_errors(["ERROR x"], start=5), 6)


class TestNone(unittest.TestCase):
    hosts = {"web01": "10.0.0.5"}

    def test_find_known_host(self):
        self.assertEqual(find_ip(self.hosts, "web01"), "10.0.0.5")

    def test_find_missing_host_is_none(self):
        self.assertIsNone(find_ip(self.hosts, "mail01"))

    def test_describe_none(self):
        self.assertEqual(describe_ip(None), "unknown host")

    def test_describe_ip(self):
        self.assertEqual(describe_ip("10.0.0.5"), "IP 10.0.0.5")

    def test_empty_string_is_not_none(self):
        self.assertEqual(describe_ip(""), "IP ")


class TestAddTag(unittest.TestCase):
    def test_calls_do_not_share_a_list(self):
        self.assertEqual(add_tag("prod"), ["prod"])
        self.assertEqual(add_tag("dev"), ["dev"])

    def test_adds_to_given_list(self):
        self.assertEqual(add_tag("b", ["a"]), ["a", "b"])


if __name__ == "__main__":
    unittest.main()
