// RetailKart — Assignment 1
// Data-quality validation commands.

// Q1. Find duplicate order identifiers.
// Expected interpretation: no output documents means no duplicate _id groups.
db.orders.aggregate([
  { $group: { _id: "$_id", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]);

// Q2. Find orders with a missing, null, or empty customer_id.
db.orders.aggregate([
  {
    $match: {
      $or: [
        { customer_id: { $exists: false } },
        { customer_id: null },
        { customer_id: "" }
      ]
    }
  }
]);
