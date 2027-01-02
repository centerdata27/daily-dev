import unittest

from lesson import Server, count_up, total_cores


class TestServer(unittest.TestCase):
    def test_defaults(self):
        s = Server("web01")
        self.assertEqual(s.name, "web01")
        self.assertEqual(s.cores, 2)
        self.assertTrue(s.is_up)
        self.assertEqual(s.incidents, [])

    def test_invalid_cores_raises(self):
        with self.assertRaises(ValueError):
            Server("bad", cores=0)

    def test_mark_down_and_up(self):
        s = Server("db01", cores=8)
        s.mark_down("disk full")
        self.assertFalse(s.is_up)
        self.assertEqual(s.status(), "db01: DOWN (8 cores, 1 incident)")
        s.mark_up()
        self.assertTrue(s.is_up)
        self.assertEqual(s.incidents, ["disk full"])  # history is kept

    def test_status_plural(self):
        s = Server("app01")
        self.assertEqual(s.status(), "app01: UP (2 cores, 0 incidents)")
        s.mark_down("a")
        s.mark_down("b")
        self.assertEqual(s.status(), "app01: DOWN (2 cores, 2 incidents)")

    def test_instances_do_not_share_lists(self):
        a, b = Server("a"), Server("b")
        a.mark_down("oops")
        self.assertEqual(b.incidents, [])

    def test_class_attribute_shared(self):
        self.assertEqual(Server("x").default_port, 22)
        self.assertEqual(Server.default_port, 22)

    def test_repr(self):
        self.assertEqual(repr(Server("web01", cores=4)), "Server('web01', cores=4)")


class TestFleetHelpers(unittest.TestCase):
    def test_count_up_and_total_cores(self):
        fleet = [Server("a", 2), Server("b", 4), Server("c", 8)]
        fleet[1].mark_down("reboot")
        self.assertEqual(count_up(fleet), 2)
        self.assertEqual(total_cores(fleet), 14)

    def test_empty_fleet(self):
        self.assertEqual(count_up([]), 0)
        self.assertEqual(total_cores([]), 0)


if __name__ == "__main__":
    unittest.main()
