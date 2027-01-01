import unittest

import lesson
from lesson import GB, bytes_to_gb_rounded_up, median_latency, module_has, pick_server


class TestBytesToGb(unittest.TestCase):
    def test_exact_and_rounded_up(self):
        self.assertEqual(bytes_to_gb_rounded_up(2 * GB), 2)
        self.assertEqual(bytes_to_gb_rounded_up(2 * GB + 1), 3)

    def test_zero_bytes(self):
        self.assertEqual(bytes_to_gb_rounded_up(0), 0)

    def test_negative_raises(self):
        with self.assertRaises(ValueError):
            bytes_to_gb_rounded_up(-1)


class TestMedianLatency(unittest.TestCase):
    def test_odd_count_ignores_spike(self):
        self.assertEqual(median_latency([12, 15, 11, 480, 14]), 14.0)

    def test_even_count_averages_middle_two(self):
        self.assertEqual(median_latency([10, 20, 30, 40]), 25.0)

    def test_empty_raises(self):
        with self.assertRaises(ValueError):
            median_latency([])


class TestPickServer(unittest.TestCase):
    def test_same_seed_same_pick(self):
        servers = ["web01", "web02", "web03", "web04"]
        self.assertEqual(pick_server(servers, 42), pick_server(servers, 42))

    def test_pick_is_from_list(self):
        self.assertIn(pick_server(["a", "b"], 1), ["a", "b"])

    def test_empty_raises(self):
        with self.assertRaises(ValueError):
            pick_server([], 1)


class TestModuleHas(unittest.TestCase):
    def test_real_module_and_attribute(self):
        self.assertTrue(module_has("math", "sqrt"))

    def test_real_module_missing_attribute(self):
        self.assertFalse(module_has("math", "not_here"))

    def test_missing_module(self):
        self.assertFalse(module_has("definitely_not_a_module_xyz", "anything"))


class TestModuleItself(unittest.TestCase):
    def test_imported_name_is_not_main(self):
        # when imported, __name__ is the file name, so the demo block doesn't run
        self.assertEqual(lesson.__name__, "lesson")

    def test_constant_is_shared(self):
        self.assertEqual(lesson.GB, 1073741824)


if __name__ == "__main__":
    unittest.main()
