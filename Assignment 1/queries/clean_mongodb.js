// From Assignment 1 in standalone mongosh. Stage unchanged raw arrays in a NEW database.
var rk = db.getSiblingDB("RetailKart_A1_Review")
if (rk.getCollectionNames().some(n=>["raw","customers","products","orders"].includes(n)))
  throw new Error("Review collections already exist. Use an empty review database.")
var source = {_id:"seed42"}
for(const k of ["customers","products","orders"])
  source[k] = JSON.parse(require("fs").readFileSync(k+"_raw.json","utf8"))
rk.raw.insertOne(source)
var rk = db.getSiblingDB("RetailKart_A1_Review")
var raw = rk.raw
printjson(raw.aggregate([{$project:{_id:0, customers:{$size:"$customers"},
  products:{$size:"$products"},orders:{$size:"$orders"}}}]).toArray())

var splitRows = key => [
  {$unwind:{path:"$"+key,includeArrayIndex:"position"}},
  {$replaceWith:{$mergeObjects:["$"+key,{position:"$position"}]}}
]
var audit = raw.aggregate([...splitRows("orders"),
  {$group:{_id:"$_id",copies:{$sum:1},versions:{$addToSet:{
    customer:"$customer_id",date:"$order_ts",items:"$items",
    total:"$order_total",status:"$status",pay:"$payment_mode",
    minutes:"$delivery_minutes"}}}},
  {$group:{_id:null,uniqueIDs:{$sum:1},
    extraCopies:{$sum:{$subtract:["$copies",1]}},
    conflicts:{$sum:{$cond:[{$gt:[{$size:"$versions"},1]},1,0]}}}}
]).toArray()
printjson(audit)
if(audit[0].conflicts) throw new Error("Conflicting duplicate IDs")

raw.aggregate([...splitRows("customers"),
  {$set:{city:{$cond:[{$eq:["$city",null]},"Unknown",
    {$cond:[{$in:[{$toLower:{$trim:{input:"$city"}}},
      ["gurgaon","gurugram"]]},"Gurugram","$city"]}]},
    signup_date:{$toDate:"$signup_date"}}},
  {$unset:"position"},{$out:"customers"}
]).toArray()
printjson(rk.customers.aggregate([
  {$group:{_id:"$city",customers:{$sum:1},
    dateType:{$first:{$type:"$signup_date"}}}},
  {$sort:{_id:1}}
]).toArray())

var categories = ["Dairy","Snacks","Beverages","Fresh Produce",
  "Staples","Personal Care","Household","Frozen"]
raw.aggregate([...splitRows("products"),
  {$set:{category:{$first:{$filter:{input:categories,as:"label",
    cond:{$eq:[{$toLower:"$$label"},
      {$toLower:{$trim:{input:"$category"}}}]}}}}}},
  {$unset:"position"},{$out:"products"}
]).toArray()
printjson(rk.products.aggregate([{$sortByCount:"$category"}]).toArray())

var uniqueOrders = [...splitRows("orders"),
  {$sort:{position:1}},
  {$group:{_id:"$_id",row:{$first:"$$ROOT"}}},{$replaceWith:"$row"},
  {$set:{status:{$switch:{branches:["Delivered","Cancelled","Returned"]
    .map(s=>({case:{$eq:[{$toLower:"$status"},s.toLowerCase()]},
      then:s})),default:null}},
    order_ts:{$dateFromString:{dateString:"$order_ts",timezone:"UTC",
      format:{$cond:[{$regexMatch:{input:"$order_ts",regex:"/"}},
        "%d/%m/%Y %H:%M","%Y-%m-%d %H:%M:%S"]},onError:null}}}},
  {$lookup:{from:"customers",localField:"customer_id",
    foreignField:"_id",as:"customer"}}
]
printjson(raw.aggregate([...uniqueOrders,{$count:"uniqueOrders"}]).toArray())

var eligible = [...uniqueOrders,
  {$match:{order_ts:{$type:"date",$lte:ISODate("2026-12-13")}}},
  {$match:{"customer.0":{$exists:true}}},
  {$unset:"customer"}
]
raw.aggregate([...eligible,{$count:"eligibleOrders"}]).toArray()
var lines = [...eligible,
  {$unwind:{path:"$items",includeArrayIndex:"line"}},
  {$set:{"items.qty":{$toInt:"$items.qty"}}},
  {$match:{"items.qty":{$gt:0}}},
  {$lookup:{from:"products",localField:"items.product_id",
    foreignField:"_id",as:"catalogue"}},
  {$unwind:"$catalogue"},
  {$set:{"items.unit_price":{$cond:[{$gt:["$items.unit_price",0]},
    "$items.unit_price","$catalogue.unit_price"]}}}
]
printjson(raw.aggregate([...lines,{$count:"validLines"}]).toArray())

var rebuilt = [...lines,
  {$sort:{position:1,line:1}},
  {$group:{_id:"$_id",order:{$first:"$$ROOT"},items:{$push:"$items"},
    order_total:{$sum:{$multiply:["$items.qty","$items.unit_price"]}}}},
  {$replaceWith:{$mergeObjects:["$order",
    {items:"$items",order_total:"$order_total"}]}},
  {$sort:{position:1}},{$unset:["line","position","catalogue"]}
]
raw.aggregate([...rebuilt,{$out:"orders"}]).toArray()
printjson(rk.orders.aggregate([
  {$group:{_id:"$status",orders:{$sum:1},value:{$sum:"$order_total"},
    nullTimes:{$sum:{$cond:[{$eq:["$delivery_minutes",null]},1,0]}}}},
  {$sort:{_id:1}}
]).toArray())

var auditLines = [{$unwind:"$items"},
  {$lookup:{from:"products",localField:"items.product_id",
    foreignField:"_id",as:"match"}},
  {$group:{_id:null, lines:{$sum:1},
    stringQty:{$sum:{$cond:[{$eq:[{$type:"$items.qty"},"string"]},1,0]}},
    badQty:{$sum:{$cond:[{$lte:[{$toInt:"$items.qty"},0]},1,0]}},
    badPrice:{$sum:{$cond:[{$lte:["$items.unit_price",0]},1,0]}},
    unmatched:{$sum:{$cond:[{$eq:["$match",[]]},1,0]}}}}
]
var before = raw.aggregate([...splitRows("orders"),...auditLines])
print(JSON.stringify(before.toArray()))
print(JSON.stringify(rk.orders.aggregate(auditLines).toArray()))

var nRows = stages => raw.aggregate([...stages,
  {$count:"n"}]).toArray()[0].n
printjson({
  rawOrders:nRows(splitRows("orders")),
  distinctOrders:nRows(uniqueOrders),
  afterDateCheck:nRows([...uniqueOrders,eligible[uniqueOrders.length]]),
  afterCustomerCheck:nRows(eligible),
  afterLineChecks:rk.orders.countDocuments({}),
  incorrectTotals:rk.orders.countDocuments({$expr:{
    $ne:["$order_total",{$sum:{$map:{input:"$items",as:"i",
      in:{$multiply:["$$i.qty","$$i.unit_price"]}}}}]}})
})
