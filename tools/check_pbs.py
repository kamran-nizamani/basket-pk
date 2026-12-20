"""Check the PBS archive and validate a newly published weekly annexure."""
import argparse
import datetime as dt
import hashlib
import json
import re
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from pbs import BLOCKS, CITIES, ITEMS, extract, verify_pdf

BASE = "https://www.pbs.gov.pk/"
ARCHIVE = BASE + "price-statistics/"
LIMIT = 12 * 1024 * 1024


def archive_records(html):
    # The archive exposes one object per week in its price-statistics table script.
    objects = re.findall(r'\{\s*date:\s*"([^"]+)"\s*,(.*?)\}', html, re.S)
    parsed_objects = []
    for date_text, body in objects:
        try:
            date = dt.datetime.strptime(date_text, "%d-%m-%Y").date()
        except ValueError:
            continue
        if re.search(r'\bannexure\s*:', body) and re.search(r'\bannexureExcel\s*:', body):
            parsed_objects.append((date, date_text, body))
    records = []
    for _, date_text, body in sorted(parsed_objects, reverse=True)[:1]:
        try:
            date = dt.datetime.strptime(date_text, "%d-%m-%Y").date()
        except ValueError:
            continue
        files = {}
        for name in ("annexure", "annexureExcel"):
            match = re.search(r'\b' + name + r'\s*:\s*"([^"]+)"', body)
            if not match:
                break
            raw = match.group(1)
            parsed = urllib.parse.urlparse(urllib.parse.urljoin(BASE, raw))
            if parsed.scheme != "https" or parsed.hostname != "www.pbs.gov.pk" or not parsed.path.startswith("/wp-content/uploads/"):
                raise ValueError("Unexpected source URL")
            files[name] = parsed.geturl()
        if len(files) == 2:
            if not files["annexure"].lower().endswith(".pdf") or not files["annexureExcel"].lower().endswith(".xlsx"):
                raise ValueError("Unexpected file type")
            records.append((date, files))
    if not records:
        raise ValueError("No complete PBS archive entries found")
    return sorted(records, key=lambda record: record[0], reverse=True)


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BasketPK/1.0"})
    for attempt in range(3):
        try:
            response = urllib.request.urlopen(request, timeout=45)
            break
        except urllib.error.HTTPError as exc:
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            time.sleep(2 ** attempt)
        except (urllib.error.URLError, TimeoutError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
    with response:
        final = urllib.parse.urlparse(response.geturl())
        if final.scheme != "https" or final.hostname != "www.pbs.gov.pk":
            raise ValueError("Unexpected download redirect")
        content = response.read(LIMIT + 1)
    if len(content) > LIMIT:
        raise ValueError("Source file exceeds size limit")
    return content


def known_date(core):
    match = re.search(r"^const dates = \[(.*?)\]", core, re.M)
    if not match:
        raise ValueError("Cannot identify known dates in core.js")
    dates = re.findall(r"'([^']+)'", match.group(1))
    if not dates:
        raise ValueError("No known dates")
    return max(dt.datetime.strptime(d, "%d %b %Y").date() for d in dates)


def run(known, directory):
    import openpyxl
    # A fresh destination prevents an old artifact being mistaken for a new report.
    if (directory / "candidate.json").exists():
        raise FileExistsError("Candidate already exists; choose a fresh output directory")
    html = download(ARCHIVE).decode("utf-8")
    date, links = archive_records(html)[0]
    if date <= known:
        print(f"Latest available PBS report: {date}. No new report after {known}.")
        return False
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        hashes = {}
        for key, filename in (("annexure", "annex.pdf"), ("annexureExcel", "annex.xlsx")):
            contents = download(links[key])
            (tmp / filename).write_bytes(contents)
            hashes[filename] = hashlib.sha256(contents).hexdigest()
        book = openpyxl.load_workbook(tmp / "annex.xlsx", read_only=True, data_only=True)
        try:
            prices = extract(list(book["Appendix-A"].values), date.strftime("%d-%m-%Y"))
        finally:
            book.close()
        verify_pdf(tmp / "annex.pdf", date.strftime("%d-%m-%Y"), prices)
        result = {"date": date.isoformat(), "sources": links, "sha256": hashes,
                  "rows": [[city, *(prices[city, k] for k in ITEMS)] for city in CITIES]}
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "candidate.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        print(f"Validated {len(result['rows'])} cities for {date}. Candidate saved for review.")
        return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--known", type=dt.date.fromisoformat, help="Override the latest date in core.js")
    parser.add_argument("--output", type=Path, default=Path("pbs-candidate"))
    args = parser.parse_args()
    run(args.known or known_date(Path("core.js").read_text(encoding="utf-8")), args.output)
