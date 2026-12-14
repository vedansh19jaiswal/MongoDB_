# One linked basket

Order O00771 references customer C132. Its first item refers to product P022. The three records below come from the cleaned Extended JSON files. MongoDB reads the $date wrappers as BSON dates.

## customers

```json
{
  "_id": "C132",
  "name": "Customer 132",
  "city": "Gurugram",
  "sector": "Sector 29",
  "segment": "Premium",
  "signup_date": {
    "$date": "2026-02-27T00:00:00Z"
  }
}
```

## products

```json
{
  "_id": "P022",
  "name": "Rice 1kg",
  "category": "Staples",
  "unit_price": 554,
  "mrp": 609
}
```

## orders

```json
{
  "_id": "O00771",
  "customer_id": "C132",
  "order_ts": {
    "$date": "2026-09-05T11:09:22Z"
  },
  "status": "Delivered",
  "payment_mode": "Card",
  "delivery_minutes": 26,
  "items": [
    {
      "product_id": "P022",
      "qty": 4,
      "unit_price": 554
    },
    {
      "product_id": "P030",
      "qty": 1,
      "unit_price": 106
    },
    {
      "product_id": "P009",
      "qty": 3,
      "unit_price": 329
    },
    {
      "product_id": "P018",
      "qty": 1,
      "unit_price": 22
    },
    {
      "product_id": "P020",
      "qty": 4,
      "unit_price": 150
    }
  ],
  "order_total": 3931
}
```
