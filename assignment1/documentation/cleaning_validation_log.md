# MongoDB cleaning results

[Compass captures](../screenshots/MongoDB-Cleaning.pdf) · [Aggregation script](../queries/clean_mongodb.js)

| Stage | Orders remaining | Reason for change |
|---|---:|---|
| Raw | 1,515 | All copies retained for audit |
| Unique IDs | 1,500 | 15 identical extras, zero conflicting copies |
| Valid date | 1,496 | Four future dates |
| Matched customer | 1,487 | Nine invalid references |
| Rebuilt baskets | 1,485 | Two orders without valid items |

MongoDB reduced 4,505 raw lines to 4,415. String quantities fell from 20 to zero, nonpositive quantities from six to zero, nonpositive prices from three to zero and unmatched products from seven to zero. All basket totals reconciled. The comparison against BDA-k matched all three collections by ID and document value.

## Independent Python comparison


Raw data is SYNTHETIC with injected defects (see 01_generate_raw.py). Counts below are measured by 02_clean_validate.py.

### Record counts
| Collection | Raw | Clean |
|---|---|---|
| customers | 200 | 200 |
| products | 40 | 40 |
| orders | 1515 | 1485 |

### Checks: before vs after
| Check | Before | After |
|---|---|---|
| duplicate order _ids (extra copies) | 15 | 0 |
| product categories not in canonical list | 9 | 0 |
| customers: city not 'Gurugram' (variants) | 27 | 0 |
| customers: city missing | 12 | 0 |
| orders: status not in {Delivered, Cancelled, Returned} | 62 | 0 |
| orders: order_ts in non-ISO format (dd/mm/yyyy) | 31 | 0 |
| orders: order_ts after 2026-12-13 (future) | 4 | 0 |
| items: qty stored as string | 20 | 0 |
| orders: order_total != sum(qty*unit_price) (as stored) | 34 | 0 |
| items: qty <= 0 | 6 | 0 |
| items: unit_price <= 0 | 3 | 0 |
| orders: customer_id with no matching customer | 9 | 0 |
| items: product_id with no matching product | 7 | 0 |
| orders: with zero items | 0 | 0 |
| delivered orders with null delivery_minutes (valid-missing check) | 0 | 0 |
| cancelled orders with a delivery_minutes value | 0 | 0 |
| duplicate customer IDs | 0 | 0 |
| duplicate product IDs | 0 | 0 |
| catalogue price or MRP invalid | 0 | 0 |
| invalid customer segment | 0 | 0 |
| unexpected payment mode | 0 | 0 |
| non-cancelled duration outside 8-35 minutes | 0 | 0 |
| missing delivery field | 0 | 0 |
| orders before known signup | 0 | 0 |
| missing or blank names | 0 | 0 |
| duplicate product within basket | 0 | 0 |

### Records removed (unrepairable)
| Reason | Orders removed |
|---|---|
| duplicate copies | 15 |
| orders with unknown customer_id (cannot repair) | 9 |
| future/unparseable order_ts (cannot repair) | 4 |
| orders left with zero valid items | 2 |

### Records repaired
| Repair | Count |
|---|---|
| order_ts: dd/mm/yyyy converted to datetime | 30 |
| items: qty string -> int | 20 |
| orders: order_total recomputed from items | 35 |
| items removed: unknown product_id | 7 |
| items: unit_price 0 -> catalogue price | 3 |
| items removed: qty <= 0 | 6 |

### Other actions
- Products: trimmed whitespace and mapped category spelling/case variants to 8 canonical names.
- Customers: city variants standardized; missing city -> Unknown; signup_date stored as a date.

### Deliberate non-actions
- delivery_minutes null for cancelled orders is valid; it is not imputed.
- Large orders were not removed as outliers.
- Removed orders are not recoverable from the clean file; raw files are retained.

### How to read the counts

Raw checks include duplicate copies. Repairs apply in sequence after deduplication. The 31 alternative date strings include a duplicate, so 30 conversions were needed. Repairing or removing a line changes the basket total, explaining why 35 totals were recomputed despite 34 initial discrepancies. Issue counts overlap.

The order count reconciles as 1,515 − 15 duplicate copies − 9 missing customer references − 4 future orders − 2 empty baskets = **1,485**. No customer or product was removed. Nine category labels and 27 city variants were standardized. Twelve missing cities became Unknown. The filter retains the fact that the city was unavailable. The synthetic catalogue is the price source for three zero-price lines. In real transactions a discount would require separate evidence.

All 109 null durations belong to cancellations. No delivery field is absent. The 1,332 delivered and 44 returned orders have durations within the generated range. Count only delivered orders when assessing successful delivery time.

The largest basket, O00771, was retained after checking the five line amounts. ₹2,216 + ₹987 + ₹600 + ₹106 + ₹22 = ₹3,931. Four packs of rice explain most of the value. [See the linked records](sample_documents.md).

The [generator](../scripts/01_generate_raw.py) and [cleaner](../scripts/02_clean_validate.py) reproduced every record in all six files with Python 3.13 and seed 42. The [runner](../scripts/run_all.py) repeats the comparison, including item order and dates.
