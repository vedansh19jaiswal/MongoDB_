# Cleaning and Validation Log

Record only checks actually executed and their observed results. Add date, collection, command, result, and any corrective action for each check.

| Check | Collection | Method | Observed result | Status |
|---|---|---|---|---|
| Document count | customers | Compass aggregation `$count` | 200 | Recorded |
| Document count | products | Compass aggregation `$count` | 40 | Recorded |
| Document count | orders | Compass aggregation `$count` | 1,485 | Recorded |
| Duplicate `_id` check | orders | `$group` by `_id`, then `$match` count > 1 | 0 matching groups | Passed |

## Pending validation
- Missing / null / empty customer IDs in orders.
- Broken customer references.
- Missing / null / empty product IDs in embedded order items.
- Broken product references.
- Missing values in required fields.
- BSON type consistency, especially `order_ts` and `signup_date`.
- Valid numeric ranges for quantity, prices, delivery time, and order total.
- Order total reconciliation against embedded items.
- Duplicate checks for customer and product identifiers.

Do not record a check as passed until the query has been run and its result captured in Compass.
