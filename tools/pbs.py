"""Verify a local PBS Appendix A workbook against its companion PDF."""
import argparse
import json
import re
import subprocess
from decimal import Decimal
from pathlib import Path

CITIES = ("Islamabad Rawalpindi Gujranwala Sialkot Lahore Faisalabad Sargodha "
          "Multan Bahawalpur Karachi Hyderabad Sukkur Larkana Peshawar "
          "Bannu Quetta Khuzdar").split()
ITEMS = {1: ("Wheat Flour Bag", "20 Kg"), 11: ("Eggs Hen (Farm)", "1 Dozen"),
         21: ("Potatoes", "1 Kg"), 22: ("Onions", "1 Kg"), 23: ("Tomatoes", "1 Kg")}
BLOCKS = (CITIES[:7], CITIES[7:14], CITIES[14:])


def check(condition, message):
    if not condition:
        raise ValueError(message)


def paisa(value):
    check(type(value) in (float, int, Decimal), f"Missing or nonnumeric price: {value}")
    amount = Decimal(str(value)) * 100
    check(amount.is_finite() and 0 < amount <= 100_000_000 and amount == int(amount),
          f"Invalid rupee price: {value}")
    return int(amount)


def extract(rows, date):
    """Validate each numbered block. National aggregates are outside city columns."""
    headers = [i for i, row in enumerate(rows) if row and row[0] == "SL."]
    check(len(headers) == 3, "Expected three Appendix A city blocks")
    result = {}
    for block, start in enumerate(headers):
        end = headers[block+1] if block < 2 else len(rows)
        names, labels = rows[start:start+2]
        check(tuple(labels[1:3]) == ("DESCRIPTION", "UNIT"), "Unexpected item headers")
        check([v for v in rows[start+3] if v] == ["PRICES ON " + date], "Wrong date")
        columns = {}
        for j in range(3, 3+3*len(BLOCKS[block]), 3):
            city = str(names[j]).split(" (")[0]
            check(city in BLOCKS[block] and city not in columns, "Unknown or repeated city")
            check(names[j] == f"{city} ({CITIES.index(city)+1:02})", "City code mismatch")
            check(tuple(labels[j:j+3]) == ("MIN", "AVG", "MAX"), "Price header changed")
            columns[city] = j
        for row in rows[start+4:end]:
            serial = row[0]
            if serial not in ITEMS:
                continue
            check(tuple(row[1:3]) == ITEMS[serial], f"Item or unit changed for {serial}")
            for city, j in columns.items():
                key = city, serial
                check(key not in result, f"Duplicate {key}")
                low, avg, high = map(paisa, row[j:j+3])
                check(low <= avg <= high, f"AVG outside range for {key}")
                result[key] = avg
    check(len(result) == len(CITIES)*len(ITEMS), "Incomplete city or item coverage")
    return result


def verify_pdf(path, date, prices):
    raw = subprocess.check_output(["pdftotext", "-layout", str(path.resolve()), "-"],
                                  encoding="utf-8")
    for page, cities in enumerate(BLOCKS):
        lines = [" ".join(l.split()) for l in raw.split("\f")[page].splitlines()]
        check("PRICES ON " + date in lines, "PDF date mismatch")
        header = next(l for l in lines if l.startswith("SL."))
        check(re.findall(r"(\w+) \(\d\d\)", header) == cities, "PDF city mismatch")
        for code, (name, unit) in ITEMS.items():
            prefix = f"{code} {name} {unit} "
            matches = [l[len(prefix):] for l in lines if l.startswith(prefix)]
            check(len(matches) == 1, f"PDF row changed: {name}")
            fields = matches[0].split()
            for i, city in enumerate(cities):
                check(paisa(Decimal(fields[3*i+1])) == prices[city, code],
                      f"PDF disagrees for {city}, {name}")


if __name__ == "__main__":
    import openpyxl
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xlsx", type=Path)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("date", help="DD-MM-YYYY")
    parser.add_argument("period", type=int, help="Zero-based index in core.js dates")
    args = parser.parse_args()
    book = openpyxl.load_workbook(args.xlsx, read_only=True, data_only=True)
    try:
        prices = extract(list(book["Appendix-A"].values), args.date)
    finally:
        book.close()
    verify_pdf(args.pdf, args.date, prices)
    print(json.dumps([[city, args.period, *(prices[city, k] for k in ITEMS)]
                      for city in CITIES]))
