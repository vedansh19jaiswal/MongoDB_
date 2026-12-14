# Rechecking the airline results

Run the following from assignment2 with a typed 2021 source export (JSON array or NDJSON with plain numbers). Use the source before exclusions.

```sh
python queries/verify_snapshot.py data/cleaned/typed.ndjson
```

The script applies the [documented exclusion keys](exclusions.csv) and independently computes totals and rankings from individual monthly rows. It compares these with [Atlas results](runs.json). The separate [Python cleaning comparison](../queries/compare_cleaning.py) tests the exclusion rules themselves. MongoDB is the primary cleaning and analysis method.

The 2021 local Atlas extract produced the following output.

```text
PASS source rows
PASS unique keys
PASS exclusion keys
PASS seven cleaned totals
PASS all qualifying carrier rates
PASS sensitivity ranking
PASS top five destination totals
PASS coverage
```

The check targets this exact historical snapshot. For a revised BTS release, investigate differing records before interpreting a failed comparison. These checks cannot establish that the original download was complete.
