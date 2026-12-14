// Run in mongosh. All operations are read-only.
{
  const d = db.getSiblingDB("RetailKart_A1_Review");
  const result = {
    counts: [d.customers, d.products, d.orders].map(c => c.countDocuments({})),
    customer: d.customers.find({_id:"C001"}, {_id:1,sector:1,segment:1}).toArray(),
    topDelivered: d.orders.find({status:"Delivered"}, {_id:1,customer_id:1,order_total:1})
      .sort({order_total:-1,_id:1}).limit(3).toArray(),
    byStatus: d.orders.aggregate([
      {$group:{_id:"$status",orders:{$sum:1},basketINR:{$sum:"$order_total"},
        nullTimes:{$sum:{$cond:[{$eq:[{$type:"$delivery_minutes"},"null"]},1,0]}}}},
      {$sort:{_id:1}}
    ]).toArray(),
    basket: d.orders.aggregate([
      {$match:{_id:"O00771"}},
      {$lookup:{from:"customers",localField:"customer_id",foreignField:"_id",as:"customer"}},
      {$unwind:"$customer"}, {$unwind:"$items"},
      {$lookup:{from:"products",localField:"items.product_id",foreignField:"_id",as:"product"}},
      {$unwind:"$product"},
      {$project:{_id:0,sector:"$customer.sector",product:"$product.name",qty:"$items.qty",
        lineINR:{$multiply:["$items.qty","$items.unit_price"]}}},
      {$sort:{lineINR:-1,product:1}}
    ]).toArray()
  };
  print(JSON.stringify(result));
}