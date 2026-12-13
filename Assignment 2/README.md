# BDMA Assignment 2 — Two Business Problems, Analysed With Queries

## Dataset
US Bureau of Transportation Statistics (BTS), Reporting Carrier On-Time Performance.

**Proposed study period:** January–June 2025. This period is provisional until the source files and coverage are checked.

**Official source:** https://www.transtats.bts.gov/DL_SelectFields.aspx?QO_fu146_anzr=b0-gvzr&gnoyr_VQ=FGJ

## Business problems
1. Airline operational reliability: compare carrier delay and cancellation performance using clearly defined denominators.
2. Airport and route performance: identify origin–destination routes with material disruption, subject to adequate flight volume.

## Workflow
1. Download and document the original BTS source files and applicable terms.
2. Inspect fields, record meaning, period, coverage, types, missing values, duplicates and plausibility.
3. Preserve raw data and create reproducible cleaned data with a cleaning log.
4. Load the cleaned records into MongoDB.
5. Run and save the aggregation queries and actual outputs.
6. Reconcile query totals with the cleaned source and document limitations.

No results or cleaning issues will be assumed in advance. The study period and final questions may be adjusted based on the actual downloaded data and quality checks.
