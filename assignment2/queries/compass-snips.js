db.airline_delay_monthly.countDocuments({year:2021});

var m = db.airline_delay_monthly
var clean = [
  {$match:{year:2021}},
  {$match:{$expr:{$and:[
    {$in:['$month',[1,2,3,4,5,6,7,8,9,10,11,12]]},
    {$regexMatch:{input:{$ifNull:['$carrier','']},regex:'^[A-Z0-9]{2}$'}},
    {$regexMatch:{input:{$ifNull:['$airport','']},regex:'^[A-Z]{3}$'}},
    {$allElementsTrue:[{$map:{input:[
      '$arr_flights','$arr_cancelled','$arr_diverted','$arr_del15',
      '$arr_delay','$carrier_delay','$weather_delay','$nas_delay',
      '$security_delay','$late_aircraft_delay'],as:'n',
      in:{$and:[{$isNumber:'$$n'},{$gte:['$$n',0]}]}}}]},
    {$lte:[{$add:['$arr_cancelled','$arr_diverted','$arr_del15']},
           '$arr_flights']},
    {$eq:['$arr_delay',{$add:['$carrier_delay','$weather_delay',
      '$nas_delay','$security_delay','$late_aircraft_delay']}]}
  ]}}}
];
m.aggregate([...clean, {$count:'validatedRows'}]).toArray();

m.aggregate([
  ...clean,
  {$group:{
    _id:null, rows:{$sum:1},
    scheduled:{$sum:'$arr_flights'},
    cancelled:{$sum:'$arr_cancelled'},
    diverted:{$sum:'$arr_diverted'},
    delayed:{$sum:'$arr_del15'},
    delayMinutes:{$sum:'$arr_delay'},
    lateAircraftMinutes:{$sum:'$late_aircraft_delay'}
  }}
]).toArray();

m.aggregate([
  ...clean,
  {$group:{_id:'$carrier', scheduled:{$sum:'$arr_flights'},
           cancelled:{$sum:'$arr_cancelled'}}},
  {$match:{scheduled:{$gte:100000}}},
  {$set:{pct:{$multiply:[100,{$divide:['$cancelled','$scheduled']}]}}},
  {$sort:{pct:-1,_id:1}},
  {$project:{scheduled:1,cancelled:1,pct:{$round:['$pct',3]}}},
  {$limit:5}
]).toArray();

m.aggregate([
  ...clean,
  {$group:{_id:'$airport', scheduled:{$sum:'$arr_flights'},
    inbound:{$sum:'$late_aircraft_delay'}, minutes:{$sum:'$arr_delay'}}},
  {$sort:{inbound:-1,_id:1}},
  {$limit:5}
]).toArray();

for (const key of ['$carrier','$airport','$month']) {
  const result = m.aggregate([
    ...clean,
    {$group:{_id:key, flights:{$sum:'$arr_flights'},
      cancelled:{$sum:'$arr_cancelled'},
      inbound:{$sum:'$late_aircraft_delay'}}},
    {$group:{_id:null, groups:{$sum:1}, flights:{$sum:'$flights'},
      cancelled:{$sum:'$cancelled'}, inbound:{$sum:'$inbound'}}},
    {$project:{_id:0}}
  ]).toArray();
  print(key, JSON.stringify(result[0]))
}