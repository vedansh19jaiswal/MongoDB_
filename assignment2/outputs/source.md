# What remains after cleaning?

Atlas · airline_analysis.airline_delay_monthly · 2021 · [Shared definitions](audit.md)

```js
m.aggregate([ ...clean,
  {$group: {_id: null,rows: {$sum: 1},scheduled: {$sum: "$arr_flights"},
  cancel: {$sum: "$arr_cancelled"},divert: {$sum: "$arr_diverted"},late: {$sum: "$arr_del15"},
  minutes: {$sum: "$arr_delay"},inbound: {$sum: "$late_aircraft_delay"}}}
]).toArray()
```

**Atlas result**

```
{_id: null,rows: 19928,scheduled: 5995305,cancel: 103052,divert: 14117,late: 1010315,
  minutes: 66612752,inbound: 23479741}
```
