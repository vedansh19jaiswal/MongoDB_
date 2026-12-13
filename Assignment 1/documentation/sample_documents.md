# Sample Documents

The following representative documents are transcribed from examples inspected in MongoDB Compass and the field values recorded during the assignment. They illustrate the document structure; they are not a complete export of any collection.

## 1. Customer document

Collection: `customers`

```javascript
{
  _id: "C001",
  name: "Customer 001",
  city: "Gurugram",
  sector: "Sector 29",
  segment: "Student",
  signup_date: ISODate("2026-05-26T00:00:00.000Z")
}
```

## 2. Product document

Collection: `products`

```javascript
{
  _id: "P001",
  name: "Milk 500ml",
  category: "Dairy",
  unit_price: 28,
  mrp: 31
}
```

## 3. Order document

Collection: `orders`

```javascript
{
  _id: "O00417",
  customer_id: "C052",
  order_ts: ISODate("2026-09-25T21:04:30.000Z"),
  status: "Delivered",
  payment_mode: "COD",
  delivery_minutes: 14,
  items: [
    {
      product_id: "P032",
      qty: 4,
      unit_price: 37
    }
  ],
  order_total: 1097
}
```

**Important:** The order above is a structural example assembled from the field names and observed example values recorded during inspection; the full original order document was not captured in the available notes. Use the Compass screenshot or original JSON export as the authoritative complete sample before submission if exact document-level fidelity is required.

## 4. Data-quality example: null delivery time

Validation identified 109 orders where `delivery_minutes` is explicitly BSON `null`. This is a validation finding, not a replacement sample order. The original records have not been modified.
