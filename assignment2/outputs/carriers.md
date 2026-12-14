# Which carriers cancel most often?

Atlas · airline_analysis.airline_delay_monthly · 2021 · [Shared definitions](audit.md)

```js
m.aggregate([ ...clean,
  {$group: {_id: "$carrier",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$match: {scheduled: {$gte: 100000}}},
  {$set: {pct: {$multiply: [100,{$divide: ["$cancel","$scheduled"]}]}}},
  {$sort: {pct: -1,_id: 1}},
  {$project: {scheduled: 1,cancel: 1,pct: {$round: ["$pct",3]}}}
]).toArray()
```

**Atlas result**

```
{_id: "G4",scheduled: 115881,cancel: 3829,pct: 3.304}
{_id: "YV",scheduled: 159809,cancel: 4818,pct: 3.015}
{_id: "NK",scheduled: 191361,cancel: 5661,pct: 2.958}
{_id: "AA",scheduled: 736397,cancel: 16476,pct: 2.237}
{_id: "MQ",scheduled: 255710,cancel: 5700,pct: 2.229}
{_id: "WN",scheduled: 1064640,cancel: 23505,pct: 2.208}
{_id: "QX",scheduled: 111628,cancel: 2096,pct: 1.878}
{_id: "OO",scheduled: 753414,cancel: 13409,pct: 1.78}
{_id: "YX",scheduled: 333063,cancel: 5850,pct: 1.756}
{_id: "AS",scheduled: 188955,cancel: 3217,pct: 1.703}
{_id: "B6",scheduled: 202702,cancel: 3299,pct: 1.628}
{_id: "F9",scheduled: 137055,cancel: 1926,pct: 1.405}
{_id: "UA",scheduled: 446837,cancel: 6107,pct: 1.367}
{_id: "OH",scheduled: 222611,cancel: 2278,pct: 1.023}
{_id: "DL",scheduled: 747998,cancel: 3631,pct: 0.485}
{_id: "9E",scheduled: 266702,cancel: 986,pct: 0.37}
```
