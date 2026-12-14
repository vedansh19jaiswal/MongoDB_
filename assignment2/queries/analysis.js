const m = db.getSiblingDB("airline_analysis").airline_delay_monthly;
const clean = [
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

// years
print("years");
printjson(m.aggregate([
  {$group: {_id: "$year",rows: {$sum: 1},first: {$min: "$month"},last: {$max: "$month"},
  missing: {$sum: {$toInt: "$flag_missing_numeric"}}}},
  {$sort: {_id: 1}}
]).toArray());

// audit
print("audit");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$group: {_id: {flag: "$flag_missing_numeric",keep: {$and: [{$in: ["$month",[1,2,3,4,5,6,7,8,9,10,
  11,12]]},{$regexMatch: {input: {$ifNull: ["$carrier",""]},regex: "^[A-Z0-9]{2}$"}},
  {$regexMatch: {input: {$ifNull: ["$airport",""]},regex: "^[A-Z]{3}$"}},
  {$allElementsTrue: [{$map: {input: ["$arr_flights","$arr_cancelled","$arr_diverted",
  "$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"],as: "n",in: {$and: [{$isNumber: "$$n"},{$gte: ["$$n",0]}]}}}]},
  {$lte: [{$add: ["$arr_cancelled","$arr_diverted","$arr_del15"]},"$arr_flights"]},
  {$eq: ["$arr_delay",{$add: ["$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"]}]}]}},rows: {$sum: 1},flights: {$sum: "$arr_flights"},
  missingWeatherCt: {$sum: {$cond: [{$isNumber: "$weather_ct"},0,1]}}}}
]).toArray());

// keys
print("keys");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$group: {_id: ["$month","$carrier","$airport"],n: {$sum: 1}}},
  {$group: {_id: null,keys: {$sum: 1},maxCopies: {$max: "$n"}}}
]).toArray());

// missing
print("missing");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$match: {flag_missing_numeric: true}},
  {$group: {_id: {$type: "$arr_flights"},n: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},inbound: {$sum: "$late_aircraft_delay"}}}
]).toArray());

// reject
print("reject");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$match: {flag_missing_numeric: false,$expr: {$not: [{$and: [{$in: ["$month",[1,2,3,4,5,6,7,8,9,
  10,11,12]]},{$regexMatch: {input: {$ifNull: ["$carrier",""]},regex: "^[A-Z0-9]{2}$"}},
  {$regexMatch: {input: {$ifNull: ["$airport",""]},regex: "^[A-Z]{3}$"}},
  {$allElementsTrue: [{$map: {input: ["$arr_flights","$arr_cancelled","$arr_diverted",
  "$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"],as: "n",in: {$and: [{$isNumber: "$$n"},{$gte: ["$$n",0]}]}}}]},
  {$lte: [{$add: ["$arr_cancelled","$arr_diverted","$arr_del15"]},"$arr_flights"]},
  {$eq: ["$arr_delay",{$add: ["$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"]}]}]}]}}},
  {$project: {_id: 0,airport: 1,carrier: 1,month: 1,arr_flights: 1,arr_cancelled: 1,arr_diverted: 1,
  arr_del15: 1,arr_delay: 1,carrier_delay: 1,weather_delay: 1,nas_delay: 1,security_delay: 1,
  late_aircraft_delay: 1}}
]).toArray());

// detail
print("detail");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$match: {$expr: {$not: [{$and: [{$in: ["$month",[1,2,3,4,5,6,7,8,9,10,11,12]]},
  {$regexMatch: {input: {$ifNull: ["$carrier",""]},regex: "^[A-Z0-9]{2}$"}},
  {$regexMatch: {input: {$ifNull: ["$airport",""]},regex: "^[A-Z]{3}$"}},
  {$allElementsTrue: [{$map: {input: ["$arr_flights","$arr_cancelled","$arr_diverted",
  "$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"],as: "n",in: {$and: [{$isNumber: "$$n"},{$gte: ["$$n",0]}]}}}]},
  {$lte: [{$add: ["$arr_cancelled","$arr_diverted","$arr_del15"]},"$arr_flights"]},
  {$eq: ["$arr_delay",{$add: ["$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"]}]}]}]}}},
  {$sort: {month: 1,carrier: 1,airport: 1}},
  {$project: {_id: 0,month: 1,carrier: 1,airport: 1,arr_flights: 1,arr_cancelled: 1,arr_delay: 1,
  late_aircraft_delay: 1}}
]).toArray());

// extreme
print("extreme");
printjson(m.aggregate([
  {$match: {year: 2021}},
  {$sort: {arr_delay: -1}},
  {$limit: 1},
  {$project: {_id: 0,month: 1,airport: 1,carrier: 1,arr_flights: 1,arr_cancelled: 1,arr_diverted: 1,
  arr_del15: 1,arr_delay: 1,carrier_delay: 1,weather_delay: 1,nas_delay: 1,security_delay: 1,
  late_aircraft_delay: 1}}
]).toArray());

// after
print("after");
printjson(m.aggregate([...clean,
  {$match: {$or: [{flag_missing_numeric: true},{$expr: {$not: [{$and: [{$in: ["$month",[1,2,3,4,5,6,
  7,8,9,10,11,12]]},{$regexMatch: {input: {$ifNull: ["$carrier",""]},regex: "^[A-Z0-9]{2}$"}},
  {$regexMatch: {input: {$ifNull: ["$airport",""]},regex: "^[A-Z]{3}$"}},
  {$allElementsTrue: [{$map: {input: ["$arr_flights","$arr_cancelled","$arr_diverted",
  "$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"],as: "n",in: {$and: [{$isNumber: "$$n"},{$gte: ["$$n",0]}]}}}]},
  {$lte: [{$add: ["$arr_cancelled","$arr_diverted","$arr_del15"]},"$arr_flights"]},
  {$eq: ["$arr_delay",{$add: ["$carrier_delay","$weather_delay","$nas_delay","$security_delay",
  "$late_aircraft_delay"]}]}]}]}}]}},
  {$count: "failures"}
]).toArray());

// types
print("types");
printjson(m.aggregate([...clean,
  {$group: {_id: null,months: {$addToSet: "$month"},yearType: {$addToSet: {$type: "$year"}},
  monthType: {$addToSet: {$type: "$month"}},
  fractional: {$sum: {$cond: [{$anyElementTrue: [{$map: {input: ["$arr_flights","$arr_cancelled",
  "$arr_diverted","$arr_del15","$arr_delay","$carrier_delay","$weather_delay","$nas_delay",
  "$security_delay","$late_aircraft_delay"],as: "x",in: {$ne: ["$$x",{$trunc: "$$x"}]}}}]},1,0]}},
  noFlights: {$sum: {$cond: [{$eq: ["$arr_flights",0]},1,0]}}}}
]).toArray());

// names
print("names");
printjson(m.aggregate([...clean,
  {$facet: {carrier: [{$group: {_id: "$carrier",names: {$addToSet: "$carrier_name"}}},
  {$match: {$or: [{"names.1":{$exists: true}},{names: {$in: [null,""]}},
  {"names.0":{$exists: false}}]}},{$count: "variants"}],airport: [{$group: {_id: "$airport",
  names: {$addToSet: "$airport_name"}}},{$match: {$or: [{"names.1":{$exists: true}},
  {names: {$in: [null,""]}},{"names.0":{$exists: false}}]}},{$count: "variants"}]}}
]).toArray());

// source
print("source");
printjson(m.aggregate([...clean,
  {$group: {_id: null,rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}}
]).toArray());

// carriers
print("carriers");
printjson(m.aggregate([...clean,
  {$group: {_id: "$carrier",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$match: {scheduled: {$gte: 100000}}},
  {$set: {pct: {$multiply: [100,{$divide: ["$cancel","$scheduled"]}]}}},
  {$sort: {pct: -1,_id: 1}},
  {$project: {scheduled: 1,cancel: 1,pct: {$round: ["$pct",3]}}}
]).toArray());

// airports
print("airports");
printjson(m.aggregate([...clean,
  {$group: {_id: "$airport",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$sort: {inbound: -1,_id: 1}},
  {$limit: 5}
]).toArray());

// checks
print("checks");
printjson(m.aggregate([...clean,
  {$facet: {carrier: [{$group: {_id: "$carrier",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},{$group: {_id: null,
  groups: {$sum: 1},rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},
  cancel: {$sum: "$cancel"},divert: {$sum: "$divert"},late: {$sum: "$late"},
  minutes: {$sum: "$minutes"},inbound: {$sum: "$inbound"}}}],airport: [{$group: {_id: "$airport",
  rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},cancel: {$sum: "$arr_cancelled"},
  divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},minutes: {$sum: "$arr_delay"},
  inbound: {$sum: "$late_aircraft_delay"}}},{$group: {_id: null,groups: {$sum: 1},
  rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},cancel: {$sum: "$cancel"},
  divert: {$sum: "$divert"},late: {$sum: "$late"},minutes: {$sum: "$minutes"},
  inbound: {$sum: "$inbound"}}}],months: [{$group: {_id: "$month",rows: {$sum: 1},
  scheduled: {$sum: "$arr_flights"},cancel: {$sum: "$arr_cancelled"},
  divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},minutes: {$sum: "$arr_delay"},
  inbound: {$sum: "$late_aircraft_delay"}}},{$group: {_id: null,groups: {$sum: 1},
  rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},cancel: {$sum: "$cancel"},
  divert: {$sum: "$divert"},late: {$sum: "$late"},minutes: {$sum: "$minutes"},
  inbound: {$sum: "$inbound"}}}],floor50: [{$group: {_id: "$carrier",rows: {$sum: 1},
  scheduled: {$sum: "$arr_flights"},cancel: {$sum: "$arr_cancelled"},
  divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},minutes: {$sum: "$arr_delay"},
  inbound: {$sum: "$late_aircraft_delay"}}},{$match: {scheduled: {$gte: 50000}}},
  {$set: {pct: {$multiply: [100,{$divide: ["$cancel","$scheduled"]}]}}},{$sort: {pct: -1,_id: 1}},
  {$project: {scheduled: 1,cancel: 1,pct: {$round: ["$pct",3]}}},{$limit: 3}]}}
]).toArray());