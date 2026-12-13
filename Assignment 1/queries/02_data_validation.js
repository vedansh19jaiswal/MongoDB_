// RetailKart — Assignment 1
// Data-quality validation commands.
// Run these in mongosh or adapt each filter/stage in MongoDB Compass.

// Q1. Find duplicate order identifiers.
// Verified in Compass: no duplicate groups were returned.
db.orders.aggregate([
  { $group: { _id: "$_id", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]);

// Q2. Check that customer_id exists on orders.
// Verified in Compass: 1,485 matching documents.
db.orders.countDocuments({ customer_id: { $exists: true } });

// Q3. Find orders with missing or null customer_id.
// Verified in Compass: no matching documents.
db.orders.find({ customer_id: null });

// Q4. Find orders with an empty-string customer_id.
// Verified in Compass: no matching documents.
db.orders.find({ customer_id: "" });

// Note: The combined $or check previously returned 1,485 documents,
// which conflicts with the individual checks above. Do not treat that
// earlier combined result as a valid count.

// Q5. Find orders whose customer_id does not match customers._id.
// Verified in Compass: 0 invalid references.
db.orders.aggregate([
  {
    $lookup: {
      from: "customers",
      localField: "customer_id",
      foreignField: "_id",
      as: "customer_match"
    }
  },
  { $match: { customer_match: { $eq: [] } } }
]);

// Q6. Find order items whose product_id does not match products._id.
// Verified in Compass: 0 invalid references.
db.orders.aggregate([
  { $unwind: "$items" },
  {
    $lookup: {
      from: "products",
      localField: "items.product_id",
      foreignField: "_id",
      as: "product_match"
    }
  },
  { $match: { product_match: { $eq: [] } } }
]);

// Q7. Find embedded order items with missing, null, or empty product_id.
// Verified in Compass: 0 matching items.
db.orders.aggregate([
  { $unwind: "$items" },
  {
    $match: {
      $or: [
        { "items.product_id": { $exists: false } },
        { "items.product_id": null },
        { "items.product_id": "" }
      ]
    }
  }
]);

// Q8. Find embedded order items with zero or negative quantities.
// Verified in Compass: 0 matching items.
db.orders.aggregate([
  { $unwind: "$items" },
  { $match: { "items.qty": { $lte: 0 } } }
]);

// Q9. Find embedded order items with negative unit_price.
// Verified in Compass: 0 matching items.
db.orders.aggregate([
  { $unwind: "$items" },
  { $match: { "items.unit_price": { $lt: 0 } } }
]);

// Q10. Find orders with negative order_total.
// Verified in Compass: 0 matching orders.
db.orders.find({ order_total: { $lt: 0 } });

// Q11. Find orders with a missing or null order_total.
// Verified in Compass: 0 matching orders.
db.orders.find({
  $or: [
    { order_total: { $exists: false } },
    { order_total: null }
  ]
});

// Q12. Find orders with a missing, null, or empty order_ts.
// Verified in Compass: 0 matching orders.
db.orders.find({
  $or: [
    { order_ts: { $exists: false } },
    { order_ts: null },
    { order_ts: "" }
  ]
});

// Q13. Find customers with a missing, null, or empty name.
// Verified in Compass: 0 matching customers.
db.customers.find({
  $or: [
    { name: { $exists: false } },
    { name: null },
    { name: "" }
  ]
});

// Q14. Find products with a missing, null, or empty name.
// Verified in Compass: 0 matching products.
db.products.find({
  $or: [
    { name: { $exists: false } },
    { name: null },
    { name: "" }
  ]
});

// Q15. Find orders where order_total differs from the sum of
// (items.qty * items.unit_price) across embedded order items.
// Verified in Compass: 0 mismatched orders.
db.orders.aggregate([
  {
    $addFields: {
      calculated_total: {
        $sum: {
          $map: {
            input: "$items",
            as: "item",
            in: { $multiply: ["$$item.qty", "$$item.unit_price"] }
          }
        }
      }
    }
  },
  { $match: { $expr: { $ne: ["$order_total", "$calculated_total"] } } }
]);

// Q16. Find products where selling price exceeds MRP.
// Verified in Compass: 0 matching products.
db.products.find({
  $expr: { $gt: ["$unit_price", "$mrp"] }
});

// Q17. Find orders with missing or null delivery_minutes.
// Verified in Compass: 109 matching orders. At least one inspected
// document had delivery_minutes explicitly set to null.
db.orders.find({
  $or: [
    { delivery_minutes: { $exists: false } },
    { delivery_minutes: null }
  ]
});

// Q18. Count orders with missing or null delivery_minutes.
// Verified in Compass: 109 orders.
db.orders.aggregate([
  {
    $match: {
      $or: [
        { delivery_minutes: { $exists: false } },
        { delivery_minutes: null }
      ]
    }
  },
  { $count: "total_affected_orders" }
]);

// Q19. Count orders where delivery_minutes is explicitly BSON null.
// Verified in Compass: 109 orders.
db.orders.aggregate([
  {
    $match: {
      delivery_minutes: null,
      $expr: {
        $eq: [
          { $type: "$delivery_minutes" },
          "null"
        ]
      }
    }
  },
  { $count: "explicit_null_count" }
]);
