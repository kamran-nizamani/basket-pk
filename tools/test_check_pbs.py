import datetime as dt
import unittest
from check_pbs import archive_records, known_date

class ArchiveChecks(unittest.TestCase):
    def test_selects_latest_complete_week(self):
        html = '''{ date: "03-12-2026", annexure: "wp-content/uploads/a.pdf",
                   annexureExcel: "wp-content/uploads/a.xlsx" },
                  { date: "10-12-2026", annexure: "wp-content/uploads/b.pdf",
                   annexureExcel: "wp-content/uploads/b.xlsx" },
                  { date: "17-12-2026", annexure: "wp-content/uploads/c.pdf" }'''
        records = archive_records(html)
        self.assertEqual(records[0][0], dt.date(2026, 12, 10))
        self.assertEqual(len(records), 1)

    def test_rejects_external_or_invalid_sources(self):
        for path in ("https://other.example/x.pdf", "http://www.pbs.gov.pk/wp-content/uploads/a.pdf", "wp-content/uploads/a.html"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                archive_records('{ date: "10-12-2026", annexure: "'+path+'", annexureExcel: "wp-content/uploads/a.xlsx" }')

    def test_known_date_uses_latest_not_last_entry(self):
        self.assertEqual(known_date("const dates = ['10 Dec 2026','03 Dec 2026']"), dt.date(2026, 12, 10))
        with self.assertRaises(ValueError):
            known_date("const dates = []")

    def test_changed_archive_fails_closed(self):
        with self.assertRaises(ValueError):
            archive_records("<html>No reports</html>")
