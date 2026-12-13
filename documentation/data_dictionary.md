# Data Dictionary

Field definitions below are based on the documents inspected in MongoDB Compass. Types should be confirmed against the complete imported datasets before final submission.

## customers

| Field | Observed example | Meaning | Observed / expected type |
|---|---|---|---|
| `_id` | `C001` | Customer identifier | String |
| `name` | `Customer 001` | Customer name | String |
| `city` | `Gurugram` | Customer city | String |
| `sector` | `Sector 29` | Locality / sector | String |
| `segment` | `Student` | Customer segment | String |
| `signup_date` | `ISODate('2026-05-26T00:00:00.000+00:00')` | Registration date | BSON Date (verified in Compass) |

## products

| Field | Observed example | Meaning | Observed / expected type |
|---|---|---|---|
| `_id` | `P001` | Product identifier | String |
| `name` | `Milk 500ml` | Product name | String |
| `category` | `Dairy` | Product category | String |
| `unit_price` | `28` | Selling price per unit | Numeric |
| `mrp` | `31` | Maximum retail price | Numeric |

## orders

| Field | Observed example | Meaning | Observed / expected type |
|---|---|---|---|
| `_id` | `O00417` | Order identifier | String |
| `customer_id` | `C052` | Reference to `customers._id` | String |
| `order_ts` | `ISODate('2026-09-25T21:04:30.000+00:00')` | Order timestamp | BSON Date (verified in Compass) |
| `status` | `Delivered` | Order status | String |
| `payment_mode` | `COD` | Payment method | String |
| `delivery_minutes` | `14` | Delivery duration in minutes | Numeric (observed in Compass; collection-wide consistency not yet checked) |
| `items` | Array | Products and quantities in the order | Array of embedded documents |
| `order_total` | `1097` | Total order value | Numeric |

### Embedded item fields

| Field | Observed example | Meaning | Type |
|---|---|---|---|
| `product_id` | `P032` | Reference to `products._id` | String |
| `qty` | `4` | Quantity ordered | Numeric |
| `unit_price` | `37` | Unit price at order time | Numeric |

**Note:** This is an initial dictionary based on sample documents. Confirm field presence, nullability, and BSON types across the full collections before treating it as final.
