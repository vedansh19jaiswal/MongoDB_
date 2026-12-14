# Where do late aircraft cost the most time?

Atlas · airline_analysis.airline_delay_monthly · 2021 · [Shared definitions](audit.md)

```js
m.aggregate([ ...clean,
  {$group: {_id: "$airport",rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}},
  {$sort: {inbound: -1,_id: 1}},
  {$limit: 5}
]).toArray()
```

**Atlas result**

```
{_id: "DFW",rows: 145,scheduled: 280342,cancel: 9254,divert: 1226,late: 52065,minutes: 4318176,
  inbound: 1657163}
{_id: "ORD",rows: 150,scheduled: 240928,cancel: 4890,divert: 599,late: 38482,minutes: 3171615,
  inbound: 1047877}
{_id: "DEN",rows: 120,scheduled: 261236,cancel: 5829,divert: 897,late: 47903,minutes: 3249621,
  inbound: 933737}
{_id: "PHX",rows: 159,scheduled: 160618,cancel: 2054,divert: 268,late: 26004,minutes: 1786279,
  inbound: 776391}
{_id: "ATL",rows: 168,scheduled: 313292,cancel: 2161,divert: 405,late: 35147,minutes: 2387961,
  inbound: 749736}
```
