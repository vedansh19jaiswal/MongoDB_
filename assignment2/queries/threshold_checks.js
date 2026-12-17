// Run after clean_mongodb.js. Each numbered block corresponds to one PDF page.
db = db.getSiblingDB("airline_analysis");

// Page 1
var raw = db.airline_delay_monthly, kept = db.validated_2021
var totals = c => c.aggregate([
  {$match:{year:2021}},
  {$group:{_id:null,rows:{$sum:1},flights:{$sum:'$arr_flights'}}}
]).toArray()[0]
var before = totals(raw), after = totals(kept)
printjson({before,after,removedRows:before.rows-after.rows,
  removedFlights:before.flights-after.flights});

// Page 2
var ranked = floor => db.validated_2021.aggregate([
  {$group:{_id:'$carrier',n:{$sum:'$arr_flights'},c:{$sum:'$arr_cancelled'}}},
  {$match:{n:{$gte:floor}}},
  {$set:{pct:{$multiply:[100,{$divide:['$c','$n']}]}}},
  {$sort:{pct:-1,_id:1}}
]).toArray()
for (var floor of [100000,50000]) {
  var rows = ranked(floor)
  printjson({floor, carriers:rows.length,
    schedules:rows.reduce((s,r)=>s+r.n,0),
    top3:rows.slice(0,3).map(r=>r._id+' '+r.pct.toFixed(3)+'%')})
};
