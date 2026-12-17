# RetailKart | Assignment 1

**MongoDB basics and data preparation** · Gurugram · 1 September–30 October 2026

This synthetic quick-commerce exercise checks whether each order can be traced to a customer and its products, and whether the basket total can be reconstructed from individual lines. The cleaned dataset contains **200 customers, 40 products and 1,485 orders**.

[Data dictionary](documentation/data_dictionary.md) · [Relationships](documentation/relationships.md) · [Linked sample documents](documentation/sample_documents.md) · [Cleaning log](documentation/cleaning_validation_log.md) · [Compass stage previews](screenshots/MongoDB-Data-Validation.docx) · [Five query and result captures](screenshots/Query-Screenshots.pdf) · [Screenshot queries](queries/screenshot_checks.js)

## Source and generation

The [Python generator](scripts/01_generate_raw.py) creates fictional records for this coursework using the standard library and seed 42. No external dataset, private customer records or third-party data licence is involved. No separate reuse licence is asserted.

Each customer represents one account, each product one catalogue pack and each order one basket. The model assigns customers to eight localities and samples Regular, Premium and Student segments with weights 6:2:2. Each of eight categories has five products. Prices vary by a random factor from 0.8 to 1.2 around a sampled base price.

The generator creates 1,500 baskets over 60 days, weighting evening hours more heavily. It samples one to five distinct products per basket and one to four packs per line. Delivered, Cancelled and Returned have sampling weights 90:7:3. These weights describe how the simulation works. Real retail performance cannot be inferred from them.

Deliberate defects include inconsistent text and date formats, invalid quantities and references, future dates, altered totals and 15 copied orders. [The cleaning log](documentation/cleaning_validation_log.md) separates the raw checks from the repairs and repeated checks.

| Collection | Original | Cleaned | Change |
|---|---:|---:|---|
| Customers | [200](customers_raw.json) | [200](customers_clean.json) | Normalized cities and dates |
| Products | [40](products_raw.json) | [40](products_clean.json) | Standardized categories |
| Orders | [1,515](orders_raw.json) | [1,485](orders_clean.json) | Removed 15 copies and 15 unusable orders |

## Primary workflow · MongoDB cleaning

[Ten Compass screenshots](screenshots/MongoDB-Cleaning.pdf) · [Runnable cleaning pipeline](queries/clean_mongodb.js) · [Comparison with the original database](queries/compare.js)

From the Assignment 1 folder on a fresh local MongoDB server run the following with standalone mongosh. The committed raw files are sufficient. No Python step is required.

```sh
mongosh --quiet --file queries/clean_mongodb.js
mongosh --quiet --file queries/01_basic_queries.js
mongosh --quiet --file queries/02_data_validation.js
```

The first script creates RetailKart_A1_Review and stops before writing if its target collections exist. In Compass the same arrays were imported together as a single raw document. This small fixture fits below MongoDB’s document size limit and preserves duplicated order IDs for inspection. The standalone loader reads the three arrays directly. Only MongoDB aggregation stages change the data. The next two scripts query the rebuilt collections.

Pages 1–2 establish the raw counts and 15 identical duplicate copies. Pages 3–4 normalize cities, dates and categories. Pages 5–7 retain one copy per ID, parse timestamps, join customers and products, repair lines and rebuild baskets with $out. Pages 8–9 show the repeated checks. Page 10 compares every record to the earlier BDA-k snapshot. Run compare.js only when that reference database is available.

## Optional comparison with the original snapshot

1. For an offline rebuild, use Python 3.13 and run `python scripts/run_all.py`. It writes to data/, checks the cleaned records and compares all six rebuilt JSON arrays with the submitted snapshots. Expect six matches. The committed snapshots remain unchanged.
2. For a fresh local MongoDB server with standalone mongosh, run the first command below once. It reads the committed cleaned files, parses dates with EJSON, creates the collections and inserts the documents. It stops if a target collection exists. Skip this step for the existing **BDA-k** database. The baseline is used only for comparison.
3. After the primary workflow, run the comparison. Expect three true values, one for each collection. The baseline import and raw loader require standalone mongosh. Both use local files.

```sh
mongosh --quiet --file queries/00_create_insert.js
mongosh --quiet --file queries/compare.js
```

## Scope and limitations

The model suits order retrieval because the basket is small and the price belongs to the purchase. Keeping customer and catalogue records separate avoids duplicating their descriptions. The single raw staging document preserves repeated identifiers for this small exercise. For a larger feed, use separate staging documents with generated keys and a source order ID to avoid the BSON document size limit.

Discarding damaged lines can reduce basket values, and replacing a zero price with catalogue price assumes there was no promotion. The generator supports that assumption here. Real records would need receipts or a discount ledger. No conclusion about actual Gurugram customers follows from these simulated orders.

## Reading the query screenshots

Run `mongosh --quiet --file queries/screenshot_checks.js` after cleaning. The five pages show the local Compass shell on RetailKart_A1_Review. The script prints each result explicitly for standalone use.

1. Find C001 and rank the three largest delivered baskets.
2. Count all three collections and test for missing, null or empty names and reference IDs. The separate validation queries check whether the IDs actually match.
3. Count orders and null delivery times by status before expanding the items.
4. Join O00771 to its customer and products and calculate each line in rupees.
5. Group lines back into orders before summing the stored totals. This counts each basket once and checks for individual discrepancies even if they cancel out in the grand total.

## Results and interpretation

[Basic queries](queries/01_basic_queries.js) · [Actual results](outputs/basic_results.json) · [Validation queries](queries/02_data_validation.js) · [Validation results](outputs/validation_results.md)

The first commands count documents and project only customer C001’s ID, locality and segment. This returns Sector 29 and Student. Filtering for delivered orders before sorting by descending value returns O00771 (₹3,931), O00426 (₹3,570) and O00125 (₹3,518). The ID settles ties. The two lookups explain O00771 by linking the customer and all five products. Rice alone accounts for ₹2,216.

| Status | Orders | Basket value (INR) | Null durations |
|---|---:|---:|---:|
| Delivered | 1,332 | 941,976 | 0 |
| Cancelled | 109 | 77,943 | 109 |
| Returned | 44 | 28,101 | 0 |
| Total | 1,485 | 1,048,020 | 109 |

All 109 null delivery times belong to cancelled orders. Replacing them with zero would artificially lower the average delivery duration. The 4,415 embedded lines reconcile to the same ₹1,048,020. Use the delivered subtotal for fulfilled basket value. The dataset contains no settlement or refund ledger.

**AI disclosure.** AI assisted with the dataset and documentation. OpenAI Codex reviewed reproducibility, corrected scripts, ran MongoDB checks and documented results.
