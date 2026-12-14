# Data Relationships

## 1. Customers to orders — referenced relationship
- `customers._id` identifies a customer.
- `orders.customer_id` stores the customer identifier for an order.
- Intended cardinality: one customer can place many orders; each order refers to one customer.
- Validate that every non-empty `orders.customer_id` matches an existing `customers._id`.

## 2. Orders to items — embedded relationship
- Each order stores an `items` array inside the order document.
- Each item has `product_id`, `qty`, and `unit_price`.
- Embedding keeps the line items together with the order and preserves the price recorded for that purchase.

## 3. Items to products — referenced relationship
- Each embedded `items.product_id` is intended to match `products._id`.
- A product may appear in many order items.
- Validate that all item product IDs match existing product documents.

## Design summary
The model combines references for customer and product identity with embedded order line items. This supports retrieving an order and its purchased items together while keeping customer and product master data in separate collections.

## Relationship table

| Parent | Link | Cardinality | Verification |
|---|---|---|---|
| customers | orders.customer_id → customers._id | One customer to zero or many orders | 1,485 orders, zero unmatched customers |
| orders | orders.items | One order contains one to five lines | 4,415 lines, zero empty baskets |
| products | items.product_id → products._id | One catalogue product to zero or many lines | Zero unmatched product references |

The [basket query](../queries/01_basic_queries.js) joins the customer once, expands the basket and then joins each product. Summing order_total after expanding the array would count the whole order once per line. Instead, each line contributes its own quantity multiplied by the embedded price.
