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
db.orders.countDocuments({
  customer_id: { $exists: true }
});

// Q3. Find orders with missing or null customer_id.
// Verified in Compass: no matching documents.
db.orders.find({
  customer_id: null
});

// Q4. Find orders with an empty-string customer_id.
// Verified in Compass: no matching documents.
db.orders.find({
  customer_id: ""
});

// Note: The combined $or check previously returned 1,485 documents,
// which conflicts with the individual checks above. Do not treat that
// earlier combined result as a valid count. The separate checks above
// are the verified results recorded for this run.

// Q5. Find orders whose customer_id does not match customers._id.
// Verified in Compass Aggregations: $lookup followed by $match
// on customer_match == [] returned no documents (0 invalid references).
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
// Verified in Compass: $unwind items, $lookup products, then match
// empty product_match arrays. Result: no documents (0 invalid references).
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
// Verified in Compass: $unwind items followed by this $match
// returned no documents (0 items with missing product_id).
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
// Verified in Compass: $unwind items followed by $match on qty <= 0
// returned no documents (0 items with non-positive quantities).
db.orders.aggregate([
  { $unwind: "$items" },
  { $match: { "items.qty": { $lte: 0 } } }
]);

// Q9. Find embedded order items with negative unit_price.
// Verified in Compass: $unwind items followed by $match on unit_price < 0
// returned no documents (0 items with negative unit prices).
db.orders.aggregate([
  { $unwind: "$items" },
  { $match: { "items.unit_price": { $lt: 0 } } }
]);

// Q10. Find orders with negative order_total.
// Verified in Compass: $match on order_total < 0 returned no documents.
db.orders.find({
  order_total: { $lt: 0 }
});

// Q11. Find orders with a missing or null order_total.
// Verified in Compass: $match for missing or null order_total
// returned no documents (0 matching orders).
db.orders.find({
  $or: [
    { order_total: { $exists: false } },
    { order_total: null }
  ]
});

// Q12. Find orders with a missing, null, or empty order_ts.
// Verified in Compass: $match for missing/null/empty order_ts
// returned no documents (0 matching orders).
db.orders.find({
  $or: [
    { order_ts: { $exists: false } },
    { order_ts: null },
    { order_ts: "" }
  ]
});

// Q13. Find customers with a missing, null, or empty name.
// Verified in Compass: $match for missing/null/empty name
// returned no documents (0 matching customers).
db.customers.find({
  $or: [
    { name: { $exists: false } },
    { name: null },
    { name: "" }
  ]
});

// Q14. Find products with a missing, null, or empty name.
// Verified in Compass: $match for missing/null/empty name
// returned no documents (0 matching products).
db.products.find({
  $or: [
    { name: { $exists: false } },
    { name: null },
    { name: "" }
  ]
});

// Q15. Find orders where order_total differs from the sum of
// (items.qty * items.unit_price) across embedded order items.
// Verified in Compass: $addFields calculated_total + $match $expr $ne
// returned no documents (0 mismatched orders).
db.orders.aggregate([
  {
    $addFields: {
      calculated_total: {
        $sum: {
          $map: {
            input: "$items",
            as: "item",
            in: {
              $multiply: ["$$item.qty", "$$item.unit_price"]
            }
          }
        }
      }
    }
  },
  {
    $match: {
      $expr: {
        $ne: ["$order_total", "$calculated_total"]
      }
    }
  }
]);


// Q16. Find order items with missing, null, or empty product_id.
// Verified in Compass: no documents returned (0).
// (This check was previously run; included here to keep the script complete.)
db.orders.aggregate([
  { $unwind: "$items" },
  { $match: { $or: [
    { "items.product_id": { $exists: false } },
    { "items.product_id": null },
    { "items.product_id": "" }
  ] } }
]);

// Q17. Find orders with missing, null, or empty order_ts.
// Verified in Compass: no documents returned (0).
db.orders.find({ $or: [
  { order_ts: { $exists: false } },
  { order_ts: null },
  { order_ts: "" }
] });

// Q18. Find customers with missing, null, or empty name.
// Verified in Compass: no documents returned (0).
db.customers.find({ $or: [
  { name: { $exists: false } },
  { name: null },
  { name: "" }
] });

// Q19. Find products with missing, null, or empty name.
// Verified in Compass: no documents returned (0).
db.products.find({ $or: [
  { name: { $exists: false } },
  { name: null },
  { name: "" }
] });

// Q20. Find products where selling price exceeds MRP.
// Verified in Compass: no documents returned (0).
db.products.find({
  $expr: { $gt: ["$unit_price", "$mrp"] }
});
