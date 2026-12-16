# Research and feasibility · 17 December 2026

## Decision

Build a reproducible grocery basket comparison for students, households and local reporters. A correspondent can hold quantities constant, change one city and export the arithmetic with both source links. A student can repeat the comparison with different quantities. These are proposed uses. No interviews, signups or willingness-to-pay evidence yet.

[Pakistan Bureau of Statistics](https://www.pbs.gov.pk/price-statistics/) publishes weekly observations for 51 items across 50 markets in 17 cities. The two linked annexures in the README separate city averages, minima and maxima. A reader comparing a personal basket across weeks has to align units, select the same columns and apply quantities. [Dawn's Karachi flour reporting](https://www.dawn.com/news/2048005) illustrates why reporting the type of price matters. A survey average cannot establish today's retail quote or a regulatory violation.

## Options

Scores are engineering judgments on a 1–5 scale. Weights in order are impact 25%, demand evidence 20%, feasibility 15%, innovation 15%, open-source value 10%, career fit 10% and scale 5%.

| Option | Ratings in order | Weighted / 5 |
|---|---|---|
|Custom basket with sources|4,3,5,3,4,4,4|3.80|
|General price charts|3,3,5,2,3,3,4|3.20|
|Short-term forecasts|4,2,2,3,3,5,4|3.15|

[Price Pulse Pakistan](https://github.com/codeby-ibtisam/price-pulse-pakistan) focuses on trends. [Pakistan Food Price Forecasting](https://github.com/habibbajwa43-lang/pk-food-prices) evaluates predictive models. Both are public code references. No code or licensing rights assumed. Charts alone leave quantity weighting to readers. Forecasting would require a longer verified series and out-of-sample evaluation. No claim of market exclusivity.

## Feasibility and next milestone

A small read-only dataset and deterministic arithmetic are sufficient. The first version includes only 70 averages from two March 2025 dates, separated by 14 days. It cannot measure national inflation. Comparing different dates and cities combines both effects. Publication lag, missing values and changing units are risks. Never substitute zero for a missing price.

[Data expansion milestone](https://github.com/kamran-nizamani/basket-pk/issues/1) requires provenance, stable identifiers and import checks. Before extending coverage, ask a student and a reporter to reproduce one same-date comparison from the official table. Record discrepancies and time taken with consent.

## Engineering log

17 December 2026 · Implemented the UI, arithmetic module, JSON observations, SQLite API and test suite in [4c827fc](https://github.com/kamran-nizamani/basket-pk/commit/4c827fcd2d91fa2648930c489ca764455dbe6491). Four local tests passed including 196 ordered comparisons and API error cases. Corrected a handwritten expected value after checking the five components. Browser smoke check covered the initial totals, quantity changes and reset. GitHub Pages configured for the static UI. Server tested locally.

Upstream lead [frictionless-py #1622](https://github.com/frictionlessdata/frictionless-py/issues/1622) reports an environment-dependent closed stream during CSV transforms. Reproduce on the current release with generated fixtures at varying sizes before proposing a patch. No reproduction or PR yet.
