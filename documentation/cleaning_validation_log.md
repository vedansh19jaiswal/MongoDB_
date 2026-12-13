# Cleaning and Validation Log

This log records checks executed in MongoDB Compass and the results reported for the RetailKart dataset. A result of zero means the executed query returned no matching documents.

## Dataset counts

| Check | Collection | Method | Observed result |
|---|---|---|---:|
| Document count | `customers` | Compass aggregation using `$count` | 200 |
| Document count | `products` | Compass aggregation using `$count` | 40 |
| Document count | `orders` | Compass aggregation using `$count` | 1,485 |

## Identifier and relationship checks

| Check | Collection / fields | Method | Observed result |
|---|---|---|---:|
| Duplicate order identifiers | `orders._id` | Group by `_id`, then match count greater than 1 | 0 duplicate groups |
| Customer ID field exists | `orders.customer_id` | `$exists: true` filter | 1,485 documents |
| Missing or null customer ID | `orders.customer_id` | `{ customer_id: null }` filter | 0 documents |
| Empty customer ID | `orders.customer_id` | Empty-string filter | 0 documents |
| Unmatched customer references | `orders.customer_id` → `customers._id` | `$lookup`, then match empty lookup arrays | 0 documents |
| Unmatched product references | `orders.items.product_id` → `products._id` | Unwind items, `$lookup`, then match empty lookup arrays | 0 documents |
| Missing, null, or empty item product ID | `orders.items.product_id` | Unwind items and match missing/null/empty values | 0 documents |

## Required-field checks

| Check | Collection / field | Method | Observed result |
|---|---|---|---:|
| Missing, null, or empty order timestamp | `orders.order_ts` | Match missing/null/empty values | 0 documents |
| Missing, null, or empty customer name | `customers.name` | Match missing/null/empty values | 0 documents |
| Missing, null, or empty product name | `products.name` | Match missing/null/empty values | 0 documents |
| Missing or null order total | `orders.order_total` | Match missing/null values | 0 documents |

## Numeric and consistency checks

| Check | Collection / field | Method | Observed result |
|---|---|---|---:|
| Zero or negative item quantity | `orders.items.qty` | Unwind items and match `qty <= 0` | 0 documents |
| Negative item unit price | `orders.items.unit_price` | Unwind items and match `unit_price < 0` | 0 documents |
| Negative order total | `orders.order_total` | Match `order_total < 0` | 0 documents |
| Order total reconciliation | `orders.order_total` and embedded items | Calculate sum of `qty × unit_price` and compare with `order_total` | 0 mismatched orders |
| Selling price above MRP | `products.unit_price` and `products.mrp` | Compare fields using `$expr` and `$gt` | 0 documents |
| Missing or null delivery time | `orders.delivery_minutes` | Match missing or null values | Matching documents found; at least one inspected value was explicitly `null`. Exact count not yet recorded. |

## Validation note and limitations

An earlier combined query for missing, null, or empty `customer_id` values appeared to return 1,485 documents. This conflicted with the separate checks, which returned 0 for missing/null and 0 for empty strings. The combined result is therefore not treated as verified and should not be used as a finding without rerunning and investigating it.

The delivery-time check found matching orders, and inspection confirmed that at least one has `delivery_minutes: null`. The total number of affected orders has not yet been counted. This is a confirmed data-quality issue; no correction has been made.

The checks above do not yet establish:
- BSON type consistency for every field.
- Whether `orders.delivery_minutes` is consistently numeric and within an acceptable range.
- Duplicate identifiers in the `customers` and `products` collections.
- Whether every numeric field is stored using the intended BSON numeric type.

No corrective data changes are recorded here. Validation findings are recorded as observed; further type and range checks remain to be completed.
