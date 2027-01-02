import unittest

from lesson import average_latency, build_tags, log_line, merge_config


class TestAverageLatency(unittest.TestCase):
    def test_several_values(self):
        self.assertEqual(average_latency(12, 15.5, 9), 12.17)

    def test_no_values(self):
        self.assertEqual(average_latency(), 0.0)

    def test_unpack_a_list(self):
        self.assertEqual(average_latency(*[20, 22, 24]), 22.0)


class TestBuildTags(unittest.TestCase):
    def test_sorted_by_key(self):
        self.assertEqual(build_tags(role="web", env="prod"), "env=prod,role=web")

    def test_no_tags(self):
        self.assertEqual(build_tags(), "")

    def test_unpack_a_dict(self):
        self.assertEqual(build_tags(**{"site": "bk", "team": "it"}), "site=bk,team=it")


class TestLogLine(unittest.TestCase):
    def test_parts_and_fields(self):
        self.assertEqual(
            log_line("warn", "disk", "at", "91%", host="web01"),
            "[WARN] disk at 91% | host=web01",
        )

    def test_custom_separator(self):
        self.assertEqual(log_line("info", "a", "b", sep="-"), "[INFO] a-b")

    def test_only_level(self):
        self.assertEqual(log_line("error"), "[ERROR]")

    def test_sep_is_keyword_only(self):
        # "-" here is just another part, not the separator.
        self.assertEqual(log_line("info", "a", "-"), "[INFO] a -")


class TestMergeConfig(unittest.TestCase):
    def test_later_wins_and_overrides_last(self):
        result = merge_config({"port": 22, "timeout": 30}, {"timeout": 60}, port=2222)
        self.assertEqual(result, {"port": 2222, "timeout": 60})

    def test_inputs_not_changed(self):
        base = {"port": 22}
        merge_config(base, user="kevin")
        self.assertEqual(base, {"port": 22})

    def test_nothing_given(self):
        self.assertEqual(merge_config(), {})


if __name__ == "__main__":
    unittest.main()
