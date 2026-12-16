# Basket PK

[Try the historical calculator](https://kamran-nizamani.github.io/basket-pk/)

Compare the cost of the same quantities in two cities or on two dates. Export the itemized comparison and source links as CSV. Seven cities, five groceries, two historical observations. No live prices, forecasts or official inflation estimates.

## Try it

Select Sukkur on 6 March 2025 and Karachi on 20 March 2025. One of each listed unit totals Rs 2,167.93 and Rs 2,336.26 respectively. Set flour to zero to remove the 20 kg bag. The difference falls from Rs 168.33 to Rs 20.31. Change just one selector at a time to isolate geography or time.

## Run and test

Use Node 24 with built-in SQLite. No package installation, keys or build step. Run `node server.cjs` and open http://127.0.0.1:3080/. Run `node --test test.cjs` and `node --check ui.js`. SQLite may emit an experimental warning.

## Architecture and deployment

GitHub Pages serves the root of main. The browser reads data.json and runs core.js locally. Quantities stay in the browser. For the optional HTTP API run server.cjs on a Node host with HOST and PORT environment variables. Defaults are loopback and 3080. Put public instances behind an HTTPS proxy with request limits. No user records, accounts or writes. Logs cover startup and unexpected errors.

The server loads a fresh in-memory SQLite table on startup. The primary key is (city, period, item) with a positive integer paisa value. The versioned JSON file is the durable source. Both interfaces use the same arithmetic. The server only serves allowlisted assets.

## API

- GET /api/prices returns rows, items, dates and sources. Each row is [city, date index, flour, eggs, potatoes, onions, tomatoes]. Prices are integer paisa per displayed unit.
- GET /api/compare?a=4&b=9&q=1,1,1,1,1 returns lines, start, end and delta in paisa. Use zero-based row indices from the same release and five whole quantities in 0–99. Delta is end minus start. Invalid parameters return 400, unknown paths 404 and unsupported methods 405.

## Data and roadmap

PBS Appendix A, page 2, AVG columns, rows 1, 11, 21, 22 and 23. [6 March](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-Annex-USCP_06032025-1.pdf#page=2) and [20 March 2025](https://www.pbs.gov.pk/wp-content/uploads/2020/07/SPI-AnnexUSCP_20032025-1.pdf#page=2). Independent project. Source data belongs to its provider.

Next steps include a validated spreadsheet importer, more dates, Urdu labels and user testing.
