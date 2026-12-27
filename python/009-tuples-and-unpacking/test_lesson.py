import unittest

from lesson import head_and_tail, min_max, parse_endpoint, swap_pair


class TestParseEndpoint(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(parse_endpoint("web01:443"), ("web01", 443))

    def test_port_is_int(self):
        _, port = parse_endpoint("db01:5432")
        self.assertIsInstance(port, int)

    def test_missing_port(self):
        with self.assertRaises(ValueError):
            parse_endpoint("web01")

    def test_non_numeric_port(self):
        with self.assertRaises(ValueError):
            parse_endpoint("web01:https")

    def test_empty_host(self):
        with self.assertRaises(ValueError):
            parse_endpoint(":80")


class TestMinMax(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(min_max([3, 9, 1, 4]), (1, 9))

    def test_single_value(self):
        self.assertEqual(min_max([7]), (7, 7))

    def test_empty(self):
        with self.assertRaises(ValueError):
            min_max([])


class TestHeadAndTail(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(head_and_tail(["a", "b", "c"]), ("a", ["b", "c"]))

    def test_one_item_gives_empty_rest(self):
        self.assertEqual(head_and_tail(["a"]), ("a", []))

    def test_empty(self):
        with self.assertRaises(ValueError):
            head_and_tail([])


class TestSwapPair(unittest.TestCase):
    def test_swap(self):
        self.assertEqual(swap_pair(("x", "y")), ("y", "x"))

    def test_returns_tuple(self):
        self.assertIsInstance(swap_pair(("x", "y")), tuple)


if __name__ == "__main__":
    unittest.main()
