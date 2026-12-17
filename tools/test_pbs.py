import unittest
from pbs import BLOCKS, CITIES, ITEMS, extract

DATE = '10-12-2026'


def fixture():
    rows = []
    for group in BLOCKS:
        header = ['SL.', None, None]
        for name in group:
            header.extend([f"{name} ({CITIES.index(name)+1:02})", None, None])
        rows.extend([header, ['NO.', 'DESCRIPTION', 'UNIT'] + ['MIN', 'AVG', 'MAX']*len(group),
                     [], ['PRICES ON '+DATE]])
        for code, (item, unit) in ITEMS.items():
            rows.append([code, item, unit] + [10, 11.11, 12]*len(group))
    return rows


class ImportChecks(unittest.TestCase):
    def test_valid_and_reordered(self):
        rows = fixture()
        rows[0][3], rows[0][6] = rows[0][6], rows[0][3]
        rows[4][4] = 10.23
        values = extract(rows, DATE)
        self.assertEqual(len(values), 85)
        self.assertEqual(values['Rawalpindi', 1], 1023)

    def test_schema_drift(self):
        for r, c, change in [(1, 4, 'MEAN'), (4, 2, '10 Kg'), (5, 1, 'Eggs'),
                             (0, 3, 'Rawalpindi (02)'), (3, 0, 'PRICES ON 01-01-2020')]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                rows = fixture()
                rows[r][c] = change
                extract(rows, DATE)

    def test_bad_averages(self):
        for value in [0, None, '11', 10.123, 9, 13]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                rows = fixture()
                rows[4][4] = value
                extract(rows, DATE)

    def test_missing_and_duplicate(self):
        rows = fixture()
        with self.assertRaisesRegex(ValueError, 'Incomplete'):
            extract(rows[:-1], DATE)
        with self.assertRaisesRegex(ValueError, 'Duplicate'):
            extract(rows+[rows[-1]], DATE)
