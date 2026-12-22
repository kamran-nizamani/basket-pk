# Research and feasibility · 17 December 2026

## Decision

Build a reproducible grocery basket comparison for students, households and local reporters. A correspondent can hold quantities constant, change one city and export the arithmetic with both source links. A student can repeat the comparison with different quantities. These are proposed uses. No interviews, signups or willingness-to-pay evidence yet.

[Pakistan Bureau of Statistics](https://www.pbs.gov.pk/price-statistics/) publishes weekly observations for 51 items across 50 markets in 17 cities. The linked annexures in the README separate city averages, minima and maxima. A reader comparing a personal basket across weeks has to align units, select the same columns and apply quantities. [Dawn's Karachi flour reporting](https://www.dawn.com/news/2048005) illustrates why reporting the type of price matters. A survey average cannot establish today's retail quote or a regulatory violation.

## Options

Scores are engineering judgments on a 1–5 scale. Weights in order are impact 25%, demand evidence 20%, feasibility 15%, innovation 15%, open-source value 10%, career fit 10% and scale 5%.

| Option | Ratings in order | Weighted / 5 |
|---|---|---|
|Custom basket with sources|4,3,5,3,4,4,4|3.80|
|General price charts|3,3,5,2,3,3,4|3.20|
|Short-term forecasts|4,2,2,3,3,5,4|3.15|

[Price Pulse Pakistan](https://github.com/codeby-ibtisam/price-pulse-pakistan) focuses on trends. [Pakistan Food Price Forecasting](https://github.com/habibbajwa43-lang/pk-food-prices) evaluates predictive models. Both are public code references. No code or licensing rights assumed. Charts alone leave quantity weighting to readers. Forecasting would require a longer verified series and out-of-sample evaluation. No claim of market exclusivity.

## Feasibility and next milestone

A small read-only dataset and deterministic arithmetic are sufficient. The first version included 70 averages from two March 2025 dates, separated by 14 days. It cannot measure national inflation. Comparing different dates and cities combines both effects. Publication lag, missing values and changing units are risks. Never substitute zero for a missing price.

[Data expansion milestone](https://github.com/kamran-nizamani/basket-pk/issues/1) requires provenance, stable identifiers and import checks. A future opt-in study could measure whether students and reporters can reproduce a same-date comparison from the official table. Record discrepancies and time taken with consent.

## Engineering log

17 December 2026 · Implemented the UI, arithmetic module, JSON observations, SQLite API and test suite in [4c827fc](https://github.com/kamran-nizamani/basket-pk/commit/4c827fcd2d91fa2648930c489ca764455dbe6491). Four local tests passed including 196 ordered comparisons and API error cases. Corrected a handwritten expected value after checking the five components. Browser smoke check covered the initial totals, quantity changes and reset. GitHub Pages configured for the static UI. Server tested locally.

Upstream lead [frictionless-py #1622](https://github.com/frictionlessdata/frictionless-py/issues/1622) reports an environment-dependent closed stream during CSV transforms. Reproduce on the current release with generated fixtures at varying sizes before proposing a patch. No reproduction or PR yet.

### 17 December 2026 · December coverage

[Source checks](DATA.md) for [issue 1](https://github.com/kamran-nizamani/basket-pk/issues/1) matched 170 workbook averages to the PDF tables. The release has 240 prices in 48 rows. Defaulting to consecutive weeks in one city isolates time. The UI warns when both dimensions change. The export and API now identify the source page for each city.

The custom basket still ranks first at 3.80/5. Two consecutive weeks improve feasibility evidence but do not establish adoption or support a forecast. Demand remains 3/5. The next priority is to check more weeks for comparable units and missing prices. No user outreach or second project.

Upstream reproduction on Python 3.12.16 with Frictionless 5.21.0 found [#1898](https://github.com/frictionlessdata/frictionless-py/issues/1898) with petl 1.8.2. [PR 1899](https://github.com/frictionlessdata/frictionless-py/pull/1899) already addresses the missing imports. With petl 1.7.17 in isolation, the [#1622](https://github.com/frictionlessdata/frictionless-py/issues/1622) pipeline on generated CSV passed at 50 rows and reported a closed file at 197 and 10,001. These sizes describe one run. The failure threshold can vary. Next isolate which transformation closes the stream and test against upstream main. No upstream patch submitted.

### 18 December 2026 · free update sources

PBS archive checked on 18 December and still lists 10 December as the latest complete weekly annexure. A scheduled GitHub Actions check now identifies newer reports and validates both formats before producing a review artifact. Publication remains manual. The [Sindh Bureau of Supply & Prices](https://agri.sindh.gov.pk/departments-wings/153) describes daily collection. The [Sindh Bureau of Statistics weekly report](https://sbos.sindh.gov.pk/files/SBOS/SPI/October%202026/SPI_Report_22_October_2026.pdf) includes Sukkur. The [Punjab Retail Price app](https://play.google.com/store/apps/details?id=pk.pitb.gov.ossp) describes daily divisional statistics. Programmatic access, reuse rights and Sukkur coverage for a free daily feed remain unverified. Official price controls and observed retail averages must stay distinct.

The prior 3.80/5 basket ranking remains provisional. No fresh user interviews or independent demand measurement occurred. More timely verified data improves feasibility, without proving demand. One major project remains active.

### 19 December 2026 · latest weekly report

PBS published the 17 December weekly report on 18 December. The checker matched all 85 selected city prices across the official workbook and PDF. The 17-city release is appended with earlier row IDs preserved. Existing weighted basket score remains 3.80/5, subject to actual user research. A free machine-readable daily feed for Sindh remains unverified.

Upstream Frictionless [issue 1622](https://github.com/frictionlessdata/frictionless-py/issues/1622) has an existing [PR 1626](https://github.com/frictionlessdata/frictionless-py/pull/1626). No duplicate patch was submitted. Daily PBS checker is scheduled but the first scheduled run has not been observed in the available workflow history. Manual live validation succeeded.

### 20 December 2026 · checker reliability

The first scheduled PBS check completed successfully on 19 December. On 20 December the archive returned HTTP 503 once from the local runtime and later returned the latest available week, 17 December. Added bounded retries for transient server and network failures and protected existing candidate files against accidental overwrite. PBS remains a weekly source. The weighted 3.80/5 basket score remains a provisional engineering judgment with no new demand evidence. No second major project opened.

Upstream Frictionless issue 1622 and PR 1626 remain open. The existing PR already addresses nested resource contexts. No new patch submitted.

### 21 December 2026 · coverage and test repair

The most recent PBS report remained 17 December on the archive check. Added the 26 November report after comparing 85 selected prices with the workbook and PDF. Appended row IDs to preserve previous API indices. Dates in the interface now sort by date, so the newest Sukkur comparison remains the default. Basket PK now covers four consecutive weeks for all 17 cities.

The previous GitHub test failed because the 20 December test called a function that imported openpyxl even when it only needed to reject an existing candidate. Moved the optional import to the point where a new workbook is opened. Tested the suite with Python site packages disabled and tested a live workbook and PDF validation.

Frictionless issue 1622 and PR 1626 remain open. No duplicate contribution submitted. The 3.80/5 opportunity score remains a provisional engineering judgment without user demand validation.

### 22 December 2026 · five consecutive weeks

PBS still lists 17 December as the latest week. Added 19 November prices after matching 85 workbook averages to the PDF, preserving previous row IDs. Five consecutive weeks are available for all 17 cities. The source check, test workflow and Pages deployment for the prior commit completed successfully. No new user-demand validation was performed and the provisional 3.80/5 score remains unchanged.

Upstream Frictionless issue 1622 and PR 1626 were checked and remain open. No duplicate contribution was sent. Free daily Sindh data access remains unverified.
