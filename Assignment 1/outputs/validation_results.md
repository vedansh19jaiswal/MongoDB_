# MongoDB validation outputs — RetailKart

These are the results reported after running the corresponding checks in MongoDB Compass. Empty result sets are recorded as **0 matching documents**.

| Check | Collection | Actual result |
|---|---|---:|
| Duplicate `_id` groups | `orders` | 0 duplicate groups |
| `customer_id` field exists | `orders` | 1,485 documents |
| `customer_id` is missing or null | `orders` | 0 documents |
| `customer_id` is an empty string | `orders` | 0 documents |
| Orders with no matching customer document (via `$lookup`) | `orders` | 0 documents |
| Order items with no matching product document (via `$lookup`) | `orders` | 0 documents |
| Embedded items with missing, null, or empty `product_id` | `orders` | 0 items |
| Embedded items with `qty <= 0` | `orders` | 0 items |
| Embedded items with negative `unit_price` | `orders` | 0 items |
| Orders with negative `order_total` | `orders` | 0 documents |
| Orders with missing or null `order_total` | `orders` | 0 documents |
| Orders with missing, null, or empty `order_ts` | `orders` | 0 documents |
| Customers with missing, null, or empty `name` | `customers` | 0 documents |
| Products with missing, null, or empty `name` | `products` | 0 documents |
| Orders with a total different from the sum of item subtotals | `orders` | 0 documents |
| Products with `unit_price > mrp` | `products` | 0 documents |
| Orders with missing or null `delivery_minutes` | `orders` | 109 orders |
| Orders with explicitly null `delivery_minutes` | `orders` | **109 orders** |

## Delivery-time validation finding

The Compass aggregation matched orders where `delivery_minutes` was missing or null, then counted the matches using `$count`. The reported result was **109 orders**. Inspection confirmed that at least one matching document contains `delivery_minutes: null`. Because the filter includes both missing and null values, the 109 matches should be described as missing-or-null, not all explicitly null. No records have been modified.

## Customer ID validation note

An earlier combined aggregation using an `$or` condition for missing, null, and empty `customer_id` values appeared to return 1,485 documents. This contradicted the separate Compass checks, so that combined result is not treated as a verified finding.

## Interpretation

The checks above found no duplicate order IDs, unmatched customer/product references, invalid item quantities, negative item prices, negative order totals, missing order totals, timestamp/name omissions, order-total reconciliation mismatches, or product selling prices above MRP. The delivery-time check identified 109 orders with missing or null delivery-time values, so the dataset should not be described as entirely clean.
