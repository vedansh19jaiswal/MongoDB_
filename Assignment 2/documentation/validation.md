# Source, model and validation trail

## Provenance and reuse

The working source is the preloaded MongoDB Atlas collection airline_analysis.airline_delay_monthly. Its schema and period correspond to the US Department of Transportation, Bureau of Transportation Statistics (BTS), [Airline On-Time Statistics and Delay Causes](https://www.transtats.bts.gov/OT_Delay/OT_DelayCause1.asp). See the [BTS definitions](https://www.bts.gov/topics/airlines-and-airports/understanding-reporting-causes-flight-delays-and-cancellations) and [USDOT repository data management statement, section 1](https://rosap.ntl.bts.gov/view/dot/36529/dot_36529_DS1.pdf#page=5) on public-domain BTS datasets. Credit belongs to BTS and the reporting carriers. Only analytical results and preparation code are distributed here. The original download file, intermediary licence and pre-import transformations could not be verified from Atlas. No separate licence is asserted for a third-party copy.

The collection has 318,017 monthly observations from June 2003 through May 2022. The analysis uses January–December 2021. These are reported US domestic operations. Coverage does not extend to all airlines worldwide or individual passengers.

## Record and relationships

One document summarizes one carrier at one destination in one calendar month. A carrier serves many airports and each airport receives multiple carriers. Each pair can recur monthly. The natural key is (year, month, carrier, airport). Names and measures sit in the same document. There are no external collection references or nested flight records. Grouping directly avoids multiplying counts in a join. Code-to-name checks test internal consistency only.

| Field | Type and unit | Meaning and missing rule |
|---|---|---|
| _id | ObjectId | MongoDB document identifier, distinct from the business key |
| year, month | integers | Calendar year and month 1–12, required |
| carrier, airport | strings | Two uppercase alphanumeric characters and three uppercase letters respectively, required |
| carrier_name, airport_name | strings | Descriptive labels, checked for missing or conflicting names |
| arr_flights | numeric, whole flights | Scheduled arrivals including cancellations and diversions |
| arr_cancelled, arr_diverted | numeric, whole flights | Schedules cancelled or diverted |
| arr_del15 | numeric, whole flights | Arrivals at least 15 minutes late |
| arr_delay | numeric, minutes | Total reported delay minutes for qualifying arrivals |
| carrier_delay, weather_delay, nas_delay, security_delay, late_aircraft_delay | numeric, minutes | Carrier, extreme weather, National Aviation System, security and previous late aircraft components |
| carrier_ct, weather_ct, nas_ct, security_ct, late_aircraft_ct | numeric, fractional flight equivalents | Cause allocations may be fractional or missing. Excluded from calculations |
| flag_missing_numeric, flag_missing_key, flag_duplicate_key, flag_negative_delay_component | Boolean | Upstream diagnostics. The original flag-generation code is unavailable |
| delay_rate_pct, cancellation_rate_pct, avg_delay_per_delayed_flight | numeric, percent or minutes per delayed arrival | Imported derived fields may be absent. Recompute from additive measures to avoid weighting errors |

All ten flight and minute measures used for validation must be numeric and nonnegative. Missing means unknown. Zero is an observed quantity. No currency is involved.

## Checklist and cleaning decisions

The [course checklist](https://adityadua.com/BDMA/assignments.html#data-quality) is applied to the analysis year. Query names below match [the evidence file](../outputs/runs.json). The original collection stays unchanged. The two stages named clean create the analysis population whenever a query runs.

| Check | Evidence and action |
|---|---|
| Scope and uniqueness | years returned 19,954 rows for 2021. keys found 19,954 distinct business keys and a maximum multiplicity of one. No deduplication. |
| Missing and invalid measures | audit and missing found 25 flagged rows failing the common filter. 22 have no flight total. The other three have five scheduled flights, all cancelled. Omitted values contribute nothing to a MongoDB sum and cannot be inferred to be zero. Exclude incomplete or incompatible rows from both questions to retain a common baseline. |
| Accounting | reject found one further row, Frontier (F9) at STL in March. 99 + 0 + 261 + 0 + 179 = 539 minutes versus 559 reported. Exclude the row with 87 schedules and three cancellations. No cause was assigned the unexplained 20 minutes. |
| Before and after | 19,954 − 25 − 1 = 19,928. Known scheduled volume falls from 5,995,397 to 5,995,305. Eight known cancellations are excluded. Including these known counts would give 103,060 / 5,995,397 = 1.719% rounded, with no adjustment for unreported values. See [all excluded keys](../outputs/exclusions.csv). |
| Recheck | after returned no failing rows. types confirms 12 months, integer date fields, zero fractional measures and zero rows with zero schedules. Retained codes match the required formats. names found no missing or multiple labels per retained code. A subset of unique keys remains unique. |
| Plausibility | Cancelled + diverted + delayed flights cannot exceed schedules. Components must equal reported minutes. extreme identified AA at DFW in June with 305,694 minutes. Its five components sum to 305,694 and 3,402 delayed + 705 cancelled + 66 diverted = 4,173 of 13,036 schedules. Retained as large but internally consistent. |
| Fitness | Counts and minutes support carrier risk and destination workload. No route or passenger-level inference is possible. The common filter sacrifices a few known schedules for comparable populations. The direct sum and all three regroupings reconcile in the [report](../README.md). |

## Fresh import into an empty local database

The existing Atlas collection is sufficient. To reconstruct the business fields independently, obtain the monthly all-airports, all-carriers delay-cause CSV from BTS for 2021, with one header row. Preserve it unchanged as data/raw/bts.csv. Use the full historical window for comparable year profiles. Revised releases may differ. The helper normalizes headers and numeric types and derives a missing-value diagnostic. It cannot reproduce undocumented upstream flags exactly.

Run from the assignment2 directory with Python 3, MongoDB Database Tools and a local MongoDB server. Use a new empty database to avoid duplicating records.

```sh
python queries/prepare.py data/raw/bts.csv data/cleaned/typed.ndjson
mongoimport --stopOnError --db airline_analysis --collection airline_delay_monthly --file data/cleaned/typed.ndjson
mongosh --file queries/analysis.js
```

The converter preserves rows. MongoDB applies the actual exclusions. Use standalone mongosh for script files. For a saved collection, run `mongosh --file queries/clean_mongodb.js` once on a local copy. The read-only analysis derives the same cleaned population directly from the source.

The Atlas analysis used the full historical collection. A 2021-only reload can reproduce the study period but cannot reproduce other years. Diagnostic flags and name checks depend on which fields the export includes. The reduced local copy used for screenshots contains keys and required measures. Use the full source for the name checks. Compare [the independent checks](../outputs/verification.md) with the recorded version before reusing any ranking.
