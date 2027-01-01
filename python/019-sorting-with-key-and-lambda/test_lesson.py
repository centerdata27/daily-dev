import unittest

from lesson import sort_hosts_naturally, sort_tickets, sort_versions, top_disk_users


class TestSortHosts(unittest.TestCase):
    def test_ignores_case(self):
        self.assertEqual(sort_hosts_naturally(["web01", "DB01", "app"]), ["app", "DB01", "web01"])

    def test_empty_list(self):
        self.assertEqual(sort_hosts_naturally([]), [])

    def test_original_not_changed(self):
        names = ["b", "A"]
        sort_hosts_naturally(names)
        self.assertEqual(names, ["b", "A"])


class TestTopDiskUsers(unittest.TestCase):
    FLEET = [
        {"name": "web01", "disk": 71},
        {"name": "db01", "disk": 93},
        {"name": "cache", "disk": 40},
    ]

    def test_fullest_first(self):
        self.assertEqual(top_disk_users(self.FLEET, 2), ["db01", "web01"])

    def test_count_bigger_than_fleet(self):
        self.assertEqual(top_disk_users(self.FLEET, 10), ["db01", "web01", "cache"])

    def test_zero_and_negative(self):
        self.assertEqual(top_disk_users(self.FLEET, 0), [])
        with self.assertRaises(ValueError):
            top_disk_users(self.FLEET, -1)


class TestSortTickets(unittest.TestCase):
    def test_priority_then_oldest(self):
        queue = [("T-3", 2, 5), ("T-1", 1, 2), ("T-2", 1, 30), ("T-4", 3, 99)]
        self.assertEqual([t[0] for t in sort_tickets(queue)], ["T-2", "T-1", "T-3", "T-4"])


class TestSortVersions(unittest.TestCase):
    def test_numeric_not_text(self):
        self.assertEqual(
            sort_versions(["1.10.0", "1.2.0", "1.9.3", "2.0.0"]),
            ["1.2.0", "1.9.3", "1.10.0", "2.0.0"],
        )

    def test_different_lengths(self):
        self.assertEqual(sort_versions(["1.2.1", "1.2", "1"]), ["1", "1.2", "1.2.1"])


if __name__ == "__main__":
    unittest.main()
