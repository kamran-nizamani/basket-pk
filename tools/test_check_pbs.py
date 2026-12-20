import datetime as dt
import unittest
import urllib.error
from unittest.mock import patch, MagicMock
from pathlib import Path
from tempfile import TemporaryDirectory
from check_pbs import archive_records, known_date, download, run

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

class ReliabilityTests(unittest.TestCase):
    def test_retry_transient_then_success(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.geturl.return_value = "https://www.pbs.gov.pk/wp-content/uploads/a.pdf"
        response.read.return_value = b"ok"
        error = urllib.error.HTTPError("https://www.pbs.gov.pk/", 503, "unavailable", {}, None)
        with patch("check_pbs.urllib.request.urlopen", side_effect=[error, response]) as opening, patch("check_pbs.time.sleep") as sleep:
            self.assertEqual(download("https://www.pbs.gov.pk/"), b"ok")
        self.assertEqual(opening.call_count, 2)
        sleep.assert_called_once_with(1)

    def test_forbidden_is_not_retried(self):
        error = urllib.error.HTTPError("https://www.pbs.gov.pk/", 403, "forbidden", {}, None)
        with patch("check_pbs.urllib.request.urlopen", side_effect=error) as opening, patch("check_pbs.time.sleep") as sleep:
            with self.assertRaises(urllib.error.HTTPError):
                download("https://www.pbs.gov.pk/")
        self.assertEqual(opening.call_count, 1)
        sleep.assert_not_called()

    def test_existing_candidate_is_preserved(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / "candidate.json"
            path.write_text("old")
            with patch("check_pbs.download") as request:
                with self.assertRaises(FileExistsError):
                    run(dt.date(2026,12,17), Path(tmp))
            request.assert_not_called()
            self.assertEqual(path.read_text(), "old")
