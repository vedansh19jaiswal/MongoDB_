# MongoDB validation outputs — RetailKart

These are the results reported after running the corresponding checks in MongoDB Compass. Empty result sets are recorded as **0 matching documents**.

| Check | Collection | Actual result |
|---|---|---:|
| Duplicate `_id` groups | `orders` | 0 duplicate groups |
| `customer_id` field exists | `orders` | 1,485 documents |
| `customer_id` is missing or null (Compass filter: `{ "customer_id": null }`) | `orders` | 0 documents |
| `customer_id` is an empty string (Compass filter: `{ "customer_id": "" }`) | `orders` | 0 documents |

## Interpretation

- No duplicate order identifier groups were returned.
- All 1,485 orders contain the `customer_id` field.
- No orders were returned by the null/missing-value filter.
- No orders were returned by the empty-string filter.

## Validation note

An earlier combined aggregation using an `$or` condition for missing, null, and empty `customer_id` values appeared to return 1,485 documents. This contradicted the separate Compass checks above, so that combined result is **not** recorded as a verified finding. The combined query should be rerun and inspected before relying on its output.

## Customer reference integrity

| Check | Actual result |
|---|---:|
| Orders with no matching customer document (via `$lookup`) | 0 documents |

The Compass aggregation joined `orders.customer_id` to `customers._id`, then filtered for empty `customer_match` arrays. The final pipeline returned no documents, indicating no unmatched customer references were found in this check.

## Product reference integrity

| Check | Actual result |
|---|---:|
| Order items with no matching product document (via `$lookup`) | 0 documents |

The Compass aggregation unwound `orders.items`, joined `items.product_id` to `products._id`, and filtered for empty `product_match` arrays. No documents were returned, indicating no unmatched product references were found in this check.

## Missing product ID validation

| Check | Actual result |
|---|---:|
| Embedded order items with missing, null, or empty `product_id` | 0 documents |

The Compass aggregation unwound the `items` array and matched missing, null, or empty `items.product_id` values. No documents were returned.

## Item quantity validation

| Check | Actual result |
|---|---:|
| Embedded order items with quantity less than or equal to zero | 0 documents |

The Compass aggregation unwound `items` and matched `items.qty <= 0`. No documents were returned.

## Order item unit-price validation

| Check | Actual result |
|---|---:|
| Embedded order items with negative `unit_price` | 0 documents |

The Compass aggregation unwound `items` and matched `items.unit_price < 0`. No documents were returned.

## Order total validation

| Check | Actual result |
|---|---:|
| Orders with negative `order_total` | 0 documents |

The Compass filter `{ "order_total": { "$lt": 0 } }` returned no documents.

## Missing order total validation

| Check | Actual result |
|---|---:|
| Orders with missing or null `order_total` | 0 documents |

The Compass aggregation `$match` stage checked whether `order_total` was missing or null. No documents were returned.

## Missing order timestamp validation

| Check | Actual result |
|---|---:|
| Orders with missing, null, or empty `order_ts` | 0 documents |

The Compass aggregation `$match` stage checked for missing, null, or empty `order_ts` values. No documents were returned.

## Missing customer name validation

| Check | Actual result |
|---|---:|
| Customers with missing, null, or empty `name` | 0 documents |

The Compass aggregation `$match` stage checked for missing, null, or empty customer names. No documents were returned.

## Missing product name validation

| Check | Actual result |
|---|---:|
| Products with missing, null, or empty `name` | 0 documents |

The Compass aggregation `$match` stage checked for missing, null, or empty product names. No documents were returned.

## Order total reconciliation

| Check | Actual result |
|---|---:|
| Orders where `order_total` differs from sum of `items.qty × items.unit_price` | 0 documents |

The Compass aggregation calculated each order's item subtotal using `$map`, `$multiply`, and `$sum`, then matched orders where the calculated value differed from `order_total`. No documents were returned.


## Product price validation

| Check | Actual result |
|---|---:|
| Products where `unit_price` is greater than `mrp` | 0 documents |

The MongoDB Compass filter compared `unit_price` and `mrp` using `$expr` and `$gt`. No documents were returned. This indicates no products in this check had a selling price above their MRP.
