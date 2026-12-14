# RetailKart data dictionary

These rules describe the cleaned synthetic snapshot. All fields must exist. Only delivery_minutes allows null. All monetary amounts are whole Indian rupees (INR). Dates use BSON Date via Extended JSON, with UTC as the storage convention. Numeric fields below are integer-valued. No specific BSON numeric subtype is required.

| Collection | Field | Type | Meaning and allowed values |
|---|---|---|---|
| customers | _id | string | Unique customer key C001–C200 |
| customers | name | string | Nonempty synthetic label Customer followed by three digits |
| customers | city | string | Gurugram or Unknown for missing source city |
| customers | sector | string | Sector 38, Sector 45, Sector 56, Sector 29, Sector 49, DLF Phase 3, Golf Course Road or Sohna Road |
| customers | segment | string | Regular, Premium or Student |
| customers | signup_date | date | Registration day at midnight, 1 Jan–8 Sep 2026 |
| products | _id | string | Unique catalogue key P001–P040 |
| products | name | string | Nonempty product and pack label |
| products | category | string | Dairy, Snacks, Beverages, Fresh Produce, Staples, Personal Care, Household or Frozen |
| products | unit_price | number | Positive catalogue price per pack, at most MRP |
| products | mrp | number | Maximum retail price per pack, rounded from 110% of catalogue price |
| orders | _id | string | Unique basket key O00001–O01500, gaps allowed after cleaning |
| orders | customer_id | string | Existing customers._id |
| orders | order_ts | date | Order placement time from 1 Sep through 30 Oct 2026, at or after registration |
| orders | status | string | Delivered, Cancelled or Returned |
| orders | payment_mode | string | UPI, Card, COD or Wallet |
| orders | delivery_minutes | number or null | 8–35 minutes for delivered and returned orders. Null only for cancellations |
| orders | items | array | One to five embedded lines with distinct products |
| orders | items.product_id | string | Existing products._id |
| orders | items.qty | number | 1–4 packs of this product |
| orders | items.unit_price | number | Positive price per pack recorded at order time |
| orders | order_total | number | Sum of quantity × price over retained lines, including cancelled and returned baskets |
