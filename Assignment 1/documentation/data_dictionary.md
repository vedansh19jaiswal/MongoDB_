# Data Dictionary

This dictionary describes the fields observed in representative documents inspected in MongoDB Compass. It records observed BSON types where verified and does not claim collection-wide type consistency unless explicitly stated.

## customers

| Field | Observed example | Meaning | Observed BSON type |
|---|---|---|---|
| `_id` | `"C001"` | Customer identifier | String |
| `name` | `"Customer 001"` | Customer name | String |
| `city` | `"Gurugram"` | Customer city | String |
| `sector` | `"Sector 29"` | Locality / sector | String |
| `segment` | `"Student"` | Customer segment | String |
| `signup_date` | `ISODate("2026-05-26T00:00:00.000Z")` | Registration date | BSON Date (observed in Compass) |

## products

| Field | Observed example | Meaning | Observed BSON type |
|---|---|---|---|
| `_id` | `"P001"` | Product identifier | String |
| `name` | `"Milk 500ml"` | Product name | String |
| `category` | `"Dairy"` | Product category | String |
| `unit_price` | `28` | Selling price per unit | Numeric value (exact BSON numeric subtype not verified) |
| `mrp` | `31` | Maximum retail price | Numeric value (exact BSON numeric subtype not verified) |

## orders

| Field | Observed example | Meaning | Observed BSON type |
|---|---|---|---|
| `_id` | `"O00417"` | Order identifier | String |
| `customer_id` | `"C052"` | Reference to `customers._id` | String |
| `order_ts` | `ISODate("2026-09-25T21:04:30.000Z")` | Order timestamp | BSON Date (observed in Compass) |
| `status` | `"Delivered"` | Order status | String |
| `payment_mode` | `"COD"` | Payment method | String |
| `delivery_minutes` | `14` in one inspected document; `null` in 109 orders | Delivery duration in minutes | Numeric example and BSON Null values observed; complete type distribution not independently profiled |
| `items` | Array of embedded documents | Products and quantities in the order | BSON Array |
| `order_total` | `1097` | Total order value | Numeric value (exact BSON numeric subtype not verified) |

### Embedded item fields

| Field | Observed example | Meaning | Observed BSON type |
|---|---|---|---|
| `product_id` | `"P032"` | Reference to `products._id` | String |
| `qty` | `4` | Quantity ordered | Numeric value (exact BSON numeric subtype not verified) |
| `unit_price` | `37` | Unit price at order time | Numeric value (exact BSON numeric subtype not verified) |

## BSON type notes

- Compass displayed `signup_date` and `order_ts` as `ISODate(...)`, confirming BSON Date values in the inspected documents.
- The identifier and descriptive examples above were observed as strings.
- Numeric examples are described as numeric values; the exact BSON subtype (such as Int32, Int64, or Double) has not been profiled across each collection.
- The delivery-time validation found 109 orders with an explicit BSON `null` value. The combined missing-or-null check also returned 109, and the separate explicit-null check returned 109.
- This is an evidence-based dictionary of observed examples, not a claim that every document has been exhaustively type-profiled.
