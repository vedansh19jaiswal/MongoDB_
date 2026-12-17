// Run after clean_mongodb.js. Each numbered block corresponds to one PDF page.
db = db.getSiblingDB("RetailKart_A1_Review");

// Page 1
printjson(db.customers.find({_id:'C001'}, {_id:1, sector:1, segment:1}).toArray())
printjson(db.orders.find({status:'Delivered'}, {_id:1,customer_id:1,order_total:1})
  .sort({order_total:-1,_id:1}).limit(3).toArray());

// Page 2
var missing = {$in:[null,'']}
printjson({
  customers:db.customers.countDocuments({}),
  missingCustomerNames:db.customers.countDocuments({name:missing}),
  products:db.products.countDocuments({}),
  missingProductNames:db.products.countDocuments({name:missing}),
  orders:db.orders.countDocuments({}),
  invalidCustomerIds:db.orders.countDocuments({customer_id:missing}),
  missingProductIds:db.orders.aggregate([{$unwind:'$items'},
    {$match:{'items.product_id':missing}},{$count:'n'}]).toArray()[0]?.n ?? 0
});

// Page 3
printjson(db.orders.aggregate([
  {$group:{_id:'$status',orders:{$sum:1},basketINR:{$sum:'$order_total'},
    nullTimes:{$sum:{$cond:[{$eq:[{$type:'$delivery_minutes'},'null']},1,0]}}}},
  {$sort:{_id:1}}
]).toArray());

// Page 4
printjson(db.orders.aggregate([
  {$match:{_id:'O00771'}},
  {$lookup:{from:'customers',localField:'customer_id',
    foreignField:'_id',as:'c'}},
  {$unwind:'$c'}, {$unwind:'$items'},
  {$lookup:{from:'products',localField:'items.product_id',
    foreignField:'_id',as:'p'}},
  {$unwind:'$p'},
  {$project:{_id:0,sector:'$c.sector',product:'$p.name',qty:'$items.qty',
    INR:{$multiply:['$items.qty','$items.unit_price']}}},
  {$sort:{INR:-1,product:1}}
]).toArray());

// Page 5
printjson(db.orders.aggregate([
  {$unwind:'$items'},
  {$group:{_id:'$_id', total:{$first:'$order_total'}, lines:{$sum:1},
    rebuilt:{$sum:{$multiply:['$items.qty','$items.unit_price']}}}},
  {$group:{_id:null, orders:{$sum:1}, lines:{$sum:'$lines'},
    recordedINR:{$sum:'$total'}, rebuiltINR:{$sum:'$rebuilt'},
    mismatches:{$sum:{$cond:[{$ne:['$total','$rebuilt']},1,0]}}}}
]).toArray());
