"""Convert BTS delay-cause CSV to typed NDJSON. No records are dropped."""
import csv
import json
import sys

measures = """arr_flights arr_del15 arr_cancelled arr_diverted arr_delay
carrier_delay weather_delay nas_delay security_delay late_aircraft_delay
carrier_ct weather_ct nas_ct security_ct late_aircraft_ct""".split()
from pathlib import Path
if len(sys.argv) == 3:
    target = Path(sys.argv[2])
    target.parent.mkdir(parents=True, exist_ok=True)
    sys.stdout = target.open("x", encoding="utf-8")
with open(sys.argv[1], encoding="utf-8-sig", newline="") as source:
    reader = csv.DictReader(source)
    reader.fieldnames = [k.strip().lower() for k in reader.fieldnames]
    required = {"year", "month", "carrier", "airport", "carrier_name", "airport_name", *measures}
    if required.difference(reader.fieldnames):
        raise ValueError(sorted(required.difference(reader.fieldnames)))
    for record in reader:
        row = {k: v.strip() for k, v in record.items() if k and v and v.strip()}
        for k in ["year", "month", *measures]:
            if k in row:
                row[k] = int(row[k]) if k in ("year", "month") else float(row[k])
        row["flag_missing_numeric"] = any(k not in row for k in measures)
        print(json.dumps(row, allow_nan=False))
