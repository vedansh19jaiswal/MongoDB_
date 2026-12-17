# US airline reliability and delay recovery | BDMA Assignment 2

**January–December 2021** · 17 reporting carriers · 371 destination airports · 5,995,305 scheduled flights

A travel buyer reviewing cancellation exposure should start with **Allegiant Air (G4)**. A network team investigating delay propagation should start with **Dallas/Fort Worth (DFW)**. The first decision depends on risk per scheduled flight. The second depends on the total time affected.

[Two additional checks](screenshots/Additional-Checks.pdf) · [Five analysis screenshots](screenshots/Query-Screenshots.pdf) · [Runnable mongosh script](queries/analysis.js) · [All pipelines and Atlas results](outputs/runs.json) · [Data dictionary and cleaning log](documentation/validation.md)

## 1. Which carrier warrants a cancellation review?

The corporate travel procurement manager needs to decide which supplier to review before renewing travel agreements. The population is 2021 domestic schedules represented in the cleaned reporting data. The fields are year, month, carrier, arr_cancelled and arr_flights.

[Carrier pipeline and all qualifying results](outputs/carriers.md) · [Sensitivity check](outputs/checks.md)

| Carrier | Scheduled flights | Cancelled | Cancellation rate |
|---|---:|---:|---:|
| Allegiant Air (G4) | 115,881 | 3,829 | 3.304% |
| Mesa Airlines (YV) | 159,809 | 4,818 | 3.015% |
| Spirit Airlines (NK) | 191,361 | 5,661 | 2.958% |
| All carriers before the volume filter | 5,995,305 | 103,052 | 1.719% |

First select the year and validated rows. Group by carrier and sum flights and cancellations across airports and months. Apply the volume floor **after** grouping so small stations still count. Compute 100 × total cancellations / total scheduled flights, sort descending at full precision, break ties by code and round for display. A simple average of monthly percentages would give a tiny station the same weight as a hub. Cancellations are already included in scheduled volume.

The 100,000-flight floor defines a large supplier, about 274 flights a day. At that volume another 100 cancellations change the rate by at most 0.10 percentage points for a fixed schedule. It retains 16 of 17 carriers and 5,934,763 schedules (98.99%). Halving the floor admits the remaining carrier and leaves the top three unchanged. This is a business screen, not a test of statistical significance.

**Decision.** G4 recorded about 33 cancellations per 1,000 schedules versus 17 across the network. Review its rebooking guarantees and compare backup options on frequently purchased routes. Southwest (WN) had more cancellations in absolute terms (23,505) but a lower rate (2.208%). A buyer choosing an individual flight should distinguish those two measures.

**Limit.** The buyer’s route mix, fares, seat availability and cancellation reasons are unknown. The ranking cannot establish whether switching suppliers would improve outcomes. Refresh with current, matched routes before changing contracts.

## 2. Where should a network team investigate cascading delays?

The network operations director needs to select one destination for a review of aircraft rotations and turnaround buffers. The population is all 371 destinations in the same cleaned year. Fields are year, month, airport, late_aircraft_delay and arr_delay, with arr_flights for scale.

[Airport pipeline and results](outputs/airports.md)

| Destination | Scheduled flights | Late-aircraft minutes | All delay minutes |
|---|---:|---:|---:|
| Dallas/Fort Worth (DFW) | 280,342 | 1,657,163 | 4,318,176 |
| Chicago O’Hare (ORD) | 240,928 | 1,047,877 | 3,171,615 |
| Denver (DEN) | 261,236 | 933,737 | 3,249,621 |
| Phoenix (PHX) | 160,618 | 776,391 | 1,786,279 |
| Atlanta (ATL) | 313,292 | 749,736 | 2,387,961 |

After validation, group by destination across all months and airlines. Sum minutes attributed to a previous late aircraft arrival, sort largest first with airport code as the tie-breaker, then limit to five. Limiting earlier would discard part of each airport’s workload. This ranking uses **absolute minutes**, so it needs no rate denominator or volume floor. For context, DFW accounts for 1,657,163 / 23,479,741 = 7.06% of network late-aircraft minutes. Within DFW the same numerator divided by 4,318,176 total delay minutes gives 38.38%.

**Decision.** DFW exceeded ORD by 609,286 minutes. Atlanta had more scheduled flights than DFW yet less than half its late-aircraft minutes. Begin with a DFW rotation review, trace previous legs using recent aircraft-level logs and pilot a buffer on recurring problem rotations. Track minutes per scheduled flight and any loss of capacity against comparable rotations.

**Limit.** Destination attribution does not locate the original disruption. The data cannot identify an aircraft, origin, time of day, passenger cost or recoverable minutes. High volume can raise absolute totals. No savings or causal effect is assumed.

## Verification

[Direct cleaned totals](outputs/source.md) · [Independent regrouping](outputs/checks.md)

| Calculation | Rows | Scheduled | Cancelled | Diverted | Late ≥15 min | Delay min | Late-aircraft min |
|---|---:|---:|---:|---:|---:|---:|---:|
| Direct sum | 19,928 | 5,995,305 | 103,052 | 14,117 | 1,010,315 | 66,612,752 | 23,479,741 |
| 17 carriers | 19,928 | 5,995,305 | 103,052 | 14,117 | 1,010,315 | 66,612,752 | 23,479,741 |
| 371 airports | 19,928 | 5,995,305 | 103,052 | 14,117 | 1,010,315 | 66,612,752 | 23,479,741 |
| 12 months | 19,928 | 5,995,305 | 103,052 | 14,117 | 1,010,315 | 66,612,752 | 23,479,741 |

The source query sums cleaned documents once. Three separate branches group and re-sum before any ranking filters. Every difference is zero. The full 16-carrier ranking excludes 60,542 schedules and 264 cancellations. The five airports account for 5,164,904 late-aircraft minutes, leaving 18,314,837 elsewhere. This tests aggregation consistency within Atlas. It cannot detect omissions in the original import.

## Cleaning evidence

[MongoDB cleaning script](queries/clean_mongodb.js) · [Three additional Compass snips](screenshots/MongoDB-Cleaning.pdf) · [Python comparison](queries/compare_cleaning.py)

The main analysis applies MongoDB filters directly. To save a separate checked collection, run `mongosh --quiet --file queries/clean_mongodb.js` from the assignment2 folder on a local copy of airline_analysis.airline_delay_monthly. The script uses the same rules as analysis.js and stops if validated_2021 already exists. Page 1 shows the accepted and rejected groups, page 2 the saved totals and page 3 the 19,928 unique business keys. The original source remains unchanged.

For an optional independent check, run `python queries/compare_cleaning.py data/cleaned/typed.ndjson comparison.ndjson` with a new output filename. A JSON array export with plain numeric fields also works. The Python check on the same 2021 Atlas extract retained 19,928 of 19,954 rows and matched MongoDB on 5,995,305 flights, 103,052 cancellations and 23,479,741 late-aircraft minutes.

## Independent results check

[Verification script](queries/verify_snapshot.py) · [Recorded checks](outputs/verification.md)

The three displayed carriers are the first three of the 16 eligible carriers. All 17 contribute to the network rate. The 100,000-flight screen excludes one carrier. The destination ranking uses minutes, so traffic volume affects the result. A minute of reported delay is not a passenger-minute.

## Reproduce

The input is the existing Atlas collection **airline_analysis.airline_delay_monthly**. Assignment 1 used RetailKart. The provisional 2025 route study was replaced because the extract ends in May 2022 and has only destination codes. Calendar 2021 is the latest complete year and includes unusual pandemic-era operating conditions.

1. Use the existing collection or follow the [fresh import instructions](documentation/validation.md). Keep credentials outside the repository.
2. In a connected mongosh session opened from the assignment2 folder, run `load("queries/analysis.js")`. The script is read-only. Run the complete script in order. It defines the shared filter, profiles coverage, audits and lists exclusions, checks the retained rows, sums the source, answers both questions and reconciles the totals.
3. Compare labelled outputs with [runs.json](outputs/runs.json). Unsorted groups and sets may appear in a different order. An empty array from the post-cleaning failure query means zero failures. The [PDF](screenshots/Query-Screenshots.pdf) contains five original MongoDB Compass window captures. The queries ran in the local Dbms-K shell on a copy of the 19,954 Atlas records for 2021, restricted to the fields needed for these checks. The first page defines the shared variables. The carrier screenshot shows the top five. The full ranking and Atlas results are linked above. [Commands shown in the screenshots](queries/compass-snips.js) can be run one block at a time in the airline_analysis shell.

### Checking exclusions and ranking stability

After the local cleaning step, run [threshold_checks.js](queries/threshold_checks.js) with `mongosh --quiet --file queries/threshold_checks.js`. The [two Compass captures](screenshots/Additional-Checks.pdf) use the saved 2021 extract.

1. The 19,954 monthly records represent 5,995,397 scheduled flights. Removing 26 records excludes 92 schedules and leaves 19,928 records representing 5,995,305 schedules.
2. Apply the minimum after adding each carrier's schedules across all months and airports. Lowering it from 100,000 to 50,000 expands coverage from 16 carriers (5,934,763 schedules) to 17 (5,995,305). The highest cancellation rates remain G4 (3.304%), YV (3.015%) and NK (2.958%). This checks sensitivity to the cutoff within 2021.

**AI disclosure.** OpenAI Codex assisted with query design and execution in Atlas, validation, interpretation, writing, screenshots and repository preparation.
