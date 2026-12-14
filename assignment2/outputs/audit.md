# Which records pass the checks?

Atlas · airline_analysis.airline_delay_monthly · 2021 · [Shared definitions](audit.md)

```js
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
m.aggregate([clean[0], {$group: {
  _id: {flag: "$flag_missing_numeric", keep: clean[1].$match.$expr},
  rows: {$sum: 1}, flights: {$sum: "$arr_flights"},
  missingWeatherCt: {$sum: {$cond: [{$isNumber: "$weather_ct"},0,1]}}
}}]).toArray()
```

**Atlas result**

```
{_id: {flag: true,keep: false},rows: 25,flights: 5,missingWeatherCt: 22}
{_id: {flag: false,keep: false},rows: 1,flights: 87,missingWeatherCt: 0}
{_id: {flag: false,keep: true},rows: 19928,flights: 5995305,missingWeatherCt: 0}
```
