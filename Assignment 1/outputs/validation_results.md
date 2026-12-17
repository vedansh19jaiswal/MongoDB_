# MongoDB validation outputs — RetailKart

The [validation queries](../queries/02_data_validation.js) were rerun in mongosh on the cleaned local collections. Empty result sets mean zero matches. The [Compass previews](../screenshots/MongoDB-Data-Validation.docx) illustrate selected stages. Page 2 of the [query captures](../screenshots/Query-Screenshots.pdf) shows full counts for names and reference IDs.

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

## Follow-up verification in Compass

Q19 found 109 explicit nulls. The [status breakdown](basic_results.json) identifies 109 cancellations and no other null durations. Missing fields = 109 combined − 109 explicit = 0. The combined invalid customer ID check was rerun and returned zero.

Q20 returned the following result.

```json
{"invalidCustomer":0,"orderDates":1485,"signupDates":200,"lines":[{"_id":null,"lines":4415,"value":1048020}]}
```

All 1,485 order timestamps and 200 signup dates have BSON date type. The sum of 4,415 extended line amounts equals the status totals of ₹77,943 + ₹941,976 + ₹28,101 = ₹1,048,020. This includes cancelled and returned baskets. It measures recorded basket value, not realized revenue.
