# Price provenance and release checks

Retrieved 17 December 2026 from the [Pakistan Bureau of Statistics weekly SPI archive](https://www.pbs.gov.pk/price-statistics/). Appendix A gives city averages in rupees. Basket PK selects wheat flour bags (20 kg), farm eggs (dozen), potatoes, onions and tomatoes (one kg each), in that order. Multiply each AVG by 100 to store integer paisa. Each basket is a simple sum of selected quantities times unit averages. No official endorsement or SPI weights are implied.

The [PBS dissemination page](https://www.pbs.gov.pk/data-dissemination/) describes the policy framework. A consultation draft is insufficient to establish a blanket reuse license. Retain attribution, date, transformations and source links. The repository does not redistribute the reports or grant rights over PBS publications. Verify applicable terms for further reuse.

| Date and period | Official workbook and report | Row IDs |
|---|---|---|
| 03 Dec 2026 · 2 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_03.12.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_03.12.2026.pdf) | 14–30 |
| 10 Dec 2026 · 3 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-Annexture_10.12.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-Annexture_10.12.2026.pdf) | 31–47 |
| 26 Nov 2026 · 5 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_26.11.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_26.11.2026.pdf) | 65–81 |
| 19 Nov 2026 · 6 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_19.11.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_19.11.2026.pdf) | 82–98 |
| 17 Dec 2026 · 4 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_17.12.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_17.12.2026.pdf) | 48–64 |
| 24 Dec 2026 · 7 | [XLSX](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_24.12.2026.xlsx) · [PDF](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_24.12.2026.pdf) | 99–115 |

Original March rows 0–13 retain their IDs. Their sources are in the README. The November and December observations went through the following two-format check.

## Reproduce

Use trusted local copies of the source files, Python 3.12, openpyxl 3.1.5 and Poppler pdftotext. From the repository root run

```sh
python tools/pbs.py Annex_03.12.2026.xlsx Annex_03.12.2026.pdf 03-12-2026 2 > week2.json
python tools/pbs.py SPI-Annexture_10.12.2026.xlsx SPI-Annexture_10.12.2026.pdf 10-12-2026 3 > week3.json
python tools/pbs.py Annex_17.12.2026.xlsx Annex_17.12.2026.pdf 17-12-2026 4 > week4.json
python tools/pbs.py Annex_26.11.2026.xlsx Annex_26.11.2026.pdf 26-11-2026 5 > week5.json
python tools/pbs.py Annex_19.11.2026.xlsx Annex_19.11.2026.pdf 19-11-2026 6 > week6.json
python tools/pbs.py Annex_24.12.2026.xlsx Annex_24.12.2026.pdf 24-12-2026 7 > week7.json
node -e "require('node:assert/strict').deepEqual(require('./data.json').slice(14,116), [...require('./week2.json'), ...require('./week3.json'), ...require('./week4.json'), ...require('./week5.json'), ...require('./week6.json'), ...require('./week7.json')])"
```

Each command emits candidate rows only after checking all three city blocks and comparing every selected AVG against the PDF. Changes to city codes, item labels, units, bounds or missing values require review. A new week needs a fresh period index, an appended block, date and source registration in core.js, coverage checks and review of the new default comparison. Review source hashes if a report changes. Keep temporary files out of commits.

### SHA-256

```
df2022e0f2e6cfcca453676a05464e753b6a3f4bad003fdb813fa6063f3b3488  Annex_03.12.2026.xlsx
84b3cf52f996fa918297db34d30ae3e07b15f5b903edba61a9b3053c06d709f3  Annex_03.12.2026.pdf
f579eefd827adc1a28085e44a38219d298fdf67f85065db3810c941681dc9e4c  SPI-Annexture_10.12.2026.xlsx
41585a28054713748fd05300acbab9f1ecb7ce6b17d65a24191bd672d797cd67  SPI-Annexture_10.12.2026.pdf
```

## Daily source checks

The **Check PBS weekly prices** GitHub Actions workflow checks the PBS archive each day and on manual dispatch. When it finds a newer complete workbook and PDF, it validates the five selected items for all 17 cities against both documents and stores a JSON candidate as a workflow artifact for 14 days. The published calculator is not changed automatically. A maintainer must inspect provenance, append the rows, update dates and sources, run tests and publish the result. The check fails if PBS changes its layout, source host or data schema. GitHub-hosted workflows are subject to account usage limits and availability. PBS publishes these observations weekly, so a daily check does not make the prices daily.

17 December 2026 source hashes, checked 19 December 2026. The candidate was cross-checked against the companion PDF.

- XLSX SHA-256: c11275793aaeaf4dfd601336b3dfa9bb572f1d249b7e4c09e078717f8cb30dcd
- PDF SHA-256: f33ecd3667329a333aa7e0b7d1e91a4be0aa8429edd7b9f3770c95b4e7a7e96a

The checker retries HTTP 429, 500, 502, 503, 504 and network failures at most twice after the first attempt, waiting one and two seconds. Other HTTP errors fail immediately. To protect a previous candidate and prevent it from being mistaken for a new result, the checker stops if candidate.json already exists in its output directory. Choose a fresh output directory or retain and review the existing file separately.

26 November 2026 source hashes, checked 21 December 2026. Workbook averages were checked against the companion PDF.

- XLSX SHA-256: a39f4349be39d93cd0b8a092e1e965bc718e9a948ecb93984b4dcfb8f1319391
- PDF SHA-256: 11051b27fa43a34da308859b9fa2bdb4515a353835fdc967faae824211fe6ec2

19 November 2026 source hashes, checked 22 December 2026.

- XLSX SHA-256: 2f4a76cac5624c0d2809b572ced2ecbbab5d4f5ebbe56d585e164f14d74d5860
- PDF SHA-256: 84c1b36fcaf89877e68cc08e2bb0ea39aefb6abaa01a257185264de363aeb7bd


24 December 2026 source hashes, independently reviewed 30 December 2026 against the existing [scheduled candidate artifact](https://github.com/kamran-nizamani/basket-pk/actions/runs/52505099332/artifacts/18137981555). The downloaded ZIP SHA-256 matched its workflow metadata. Fresh official PDF and XLSX hashes matched the artifact; all 85 selected AVG prices (five units across 17 cities) matched both source formats. The candidate is used without regenerating it, with period 7 appended; rows 0–98 are unchanged. Prices remain historical weekly averages, not current store prices.

- XLSX SHA-256: ac456cc0e27443ff74f0bdc68f742bd367cb36dc3e7a2612312ec457b3a268d3
- PDF SHA-256: d475815bcc111cae031567a27291f701b5ff5f67d8d72a91d8555824c754c491
- Candidate ZIP SHA-256: eec0c095b304f77620450b3bd2468641f7a8cda853826aab7f5d9e1a4fba6b59
