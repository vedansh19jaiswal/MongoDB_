# Do the grouped totals agree?

Atlas · airline_analysis.airline_delay_monthly · 2021 · [Shared definitions](audit.md)

```js
m.aggregate([ ...clean, {$facet: {
carrier: [
  {$group: {_id: "$carrier",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$group: {_id: null,groups: {$sum: 1},rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},
  cancel: {$sum: "$cancel"},divert: {$sum: "$divert"},late: {$sum: "$late"},
  minutes: {$sum: "$minutes"},inbound: {$sum: "$inbound"}}}
],
airport: [
  {$group: {_id: "$airport",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$group: {_id: null,groups: {$sum: 1},rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},
  cancel: {$sum: "$cancel"},divert: {$sum: "$divert"},late: {$sum: "$late"},
  minutes: {$sum: "$minutes"},inbound: {$sum: "$inbound"}}}
],
months: [
  {$group: {_id: "$month",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$group: {_id: null,groups: {$sum: 1},rows: {$sum: "$rows"},scheduled: {$sum: "$scheduled"},
  cancel: {$sum: "$cancel"},divert: {$sum: "$divert"},late: {$sum: "$late"},
  minutes: {$sum: "$minutes"},inbound: {$sum: "$inbound"}}}
],
floor50: [
  {$group: {_id: "$carrier",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$match: {scheduled: {$gte: 50000}}},
  {$set: {pct: {$multiply: [100,{$divide: ["$cancel","$scheduled"]}]}}},
  {$sort: {pct: -1,_id: 1}},
  {$project: {scheduled: 1,cancel: 1,pct: {$round: ["$pct",3]}}},
  {$limit: 3}
]
}}]).toArray()
```

**Atlas result**

```
carrier  [{_id: null,groups: 17,rows: 19928,scheduled: 5995305,cancel: 103052,divert: 14117,late: 1010315,
  minutes: 66612752,inbound: 23479741}]
airport  [{_id: null,groups: 371,rows: 19928,scheduled: 5995305,cancel: 103052,divert: 14117,late: 1010315,
  minutes: 66612752,inbound: 23479741}]
months  [{_id: null,groups: 12,rows: 19928,scheduled: 5995305,cancel: 103052,divert: 14117,late: 1010315,
  minutes: 66612752,inbound: 23479741}]
floor50  [{_id: "G4",scheduled: 115881,cancel: 3829,pct: 3.304},{_id: "YV",scheduled: 159809,cancel: 4818,
  pct: 3.015},{_id: "NK",scheduled: 191361,cancel: 5661,pct: 2.958}]
```
