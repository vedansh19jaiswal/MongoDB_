var flights = db.getSiblingDB("airline_analysis").airline_delay_monthly;
var rules = [
  {$match: {year: 2021}},
  {$match: {$expr: {$and: [{$in: ["$month",[1,2,3,4,5,6,7,8,9,10,11,12]]},
  {$regexMatch: {input: {$ifNull: ["$carrier",""]},regex: "^[A-Z0-9]{2}$"}},
  {$regexMatch: {input: {$ifNull: ["$airport",""]},regex: "^[A-Z]{3}$"}},
  {$allElementsTrue: [{$map: {input: ["$arr_flights","$arr_cancelled","$arr_diverted",
  "$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"],as: "n",in: {$and: [{$isNumber: "$$n"},{$gte: ["$$n",0]}]}}}]},
  {$lte: [{$add: ["$arr_cancelled","$arr_diverted","$arr_del15"]},"$arr_flights"]},
  {$eq: ["$arr_delay",{$add: ["$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"]}]}]}}}
];

printjson(flights.aggregate([rules[0],{$group:{
  _id:rules[1].$match.$expr,rows:{$sum:1},
  scheduled:{$sum:"$arr_flights"}}}]).toArray())

var airDB = db.getSiblingDB("airline_analysis")
if (airDB.getCollectionNames().includes("validated_2021")) {
  throw new Error("Existing validated_2021 preserved")
}
const profile = flights.aggregate([rules[0],
  {$group:{_id:["$month","$carrier","$airport"],copies:{$sum:1}}},
  {$group:{_id:null,maxCopies:{$max:"$copies"}}}
]).toArray()
if (!profile.length || profile[0].maxCopies !== 1)
  throw new Error("Check 2021 coverage and duplicate keys before saving")
if (!flights.aggregate([...rules,{$limit:1}]).hasNext())
  throw new Error("No eligible records. Check numeric types.")
flights.aggregate([...rules,{$out:"validated_2021"}]).toArray()
printjson(airDB.validated_2021.aggregate([
  {$group:{_id:null,rows:{$sum:1},flights:{$sum:"$arr_flights"},
    cancelled:{$sum:"$arr_cancelled"},
    inboundMinutes:{$sum:"$late_aircraft_delay"}}}
]).toArray())

printjson(airDB.validated_2021.aggregate([
  {$group:{_id:["$month","$carrier","$airport"],copies:{$sum:1}}},
  {$group:{_id:null,keys:{$sum:1},maxCopies:{$max:"$copies"}}}
]).toArray())