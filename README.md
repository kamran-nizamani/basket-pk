# Basket PK

[Try the historical calculator](https://kamran-nizamani.github.io/basket-pk/)

Compare the cost of the same quantities in two cities or on two dates. Export the itemized comparison and source links as CSV. Five groceries across eight dates. Seven cities in March 2025 and all 17 PBS cities for six weeks in November and December 2026. No live prices, forecasts or official inflation estimates.

## Try it

Reset starts with Sukkur on 17 and 24 December 2026. One of each unit cost Rs 3,980.00 and Rs 3,900.00. The basket decreased by Rs 80.00. Swap reverses the comparison without changing quantities.

For a historical example, select Sukkur on 6 March 2025 and Karachi on 20 March 2025. One of each listed unit totals Rs 2,167.93 and Rs 2,336.26 respectively. Set flour to zero to remove the 20 kg bag. The difference falls from Rs 168.33 to Rs 20.31. Change just one selector at a time to isolate geography or time.

## Run and test

Use Node 24 with built-in SQLite. No package installation, keys or build step. Run `node server.cjs` and open http://127.0.0.1:3080/. Run `node --test test.cjs` and `node --check ui.js`. SQLite may emit an experimental warning.

## Architecture and deployment

GitHub Pages serves the root of main. The browser reads data.json and runs core.js locally. Quantities stay in the browser. For the optional HTTP API run server.cjs on a Node host with HOST and PORT environment variables. Defaults are loopback and 3080. Put public instances behind an HTTPS proxy with request limits. No user records, accounts or writes. Logs cover startup and unexpected errors.

The server loads a fresh in-memory SQLite table on startup. The primary key is (city, period, item) with a positive integer paisa value. The versioned JSON file is the durable source. Both interfaces use the same arithmetic. The server only serves allowlisted assets.

## API

- GET /api/prices returns rows, items, dates, sources by period and rowSources with the exact PDF page per row. Each row is [city, date index, flour, eggs, potatoes, onions, tomatoes]. Prices are integer paisa per displayed unit.
- GET /api/compare?a=4&b=9&q=1,1,1,1,1 returns lines, start, end and delta in paisa. Use zero-based row indices from the same release and five whole quantities in 0–99. Delta is end minus start. Invalid parameters return 400, unknown paths 404 and unsupported methods 405.

## Data and roadmap

PBS Appendix A, AVG columns, rows 1, 11, 21, 22 and 23. Original observations from page 2 of [6 March](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-Annex-USCP_06032025-1.pdf#page=2) and [20 March 2025](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-AnnexUSCP_20032025-1.pdf#page=2). Independent project. Source data belongs to its provider.

December sources cover pages 1–3 of [3 December](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_03.12.2026.pdf), [10 December](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-Annexture_10.12.2026.pdf), [17 December](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_17.12.2026.pdf), and [24 December 2026](https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_24.12.2026.pdf). See [data checks](DATA.md) for workbook links, checksums and how to reproduce the extraction. The code license applies to software only.

Run `python3 -m unittest discover -s tools` for importer fixtures. For optional end-to-end checks install Playwright for Python and Chromium, start the server, then run `python tools/smoke.py`. Supply a URL as the first argument for a deployed site or set CHROMIUM to a local browser executable.

Next steps include adding validated weeks and Urdu labels. See [research and engineering notes](RESEARCH.md).

