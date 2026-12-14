"""Verify the submitted 2021 snapshot against the stored Atlas outputs. No database writes."""
import csv, json, sys
from pathlib import Path
from collections import defaultdict

out = Path(__file__).resolve().parent.parent / "outputs"
runs = json.loads((out / "runs.json").read_text(encoding="utf8"))
def expected(name):
    return runs[name]["output"]

def check(actual, target, label):
    if actual != target:
        raise ValueError(f"{label} differs from the submitted snapshot")
    print("PASS", label)

source = Path(sys.argv[1]).read_text(encoding="utf-8-sig")
data = json.loads(source) if source.lstrip().startswith("[") else [
    json.loads(s) for s in source.splitlines() if s.strip()]
rows = [r for r in data if r.get("year")==2021]
def key(r):
    return (int(r["month"]),r["carrier"],r["airport"])
check(len(rows),19954,"source rows")
check(len(set(map(key,rows))),len(rows),"unique keys")
with (out / "exclusions.csv").open(encoding="utf-8-sig",newline="") as f:
    excluded = {key(r) for r in csv.DictReader(f)}
check(len(excluded),26,"exclusion keys")
kept = [r for r in rows if key(r) not in excluded]
def total(records, name=None):
    cols = dict(scheduled="arr_flights",cancel="arr_cancelled",divert="arr_diverted",
                late="arr_del15", minutes="arr_delay", inbound="late_aircraft_delay")
    return {"_id": name,"rows":len(records),
            **{alias:sum(r[field] for r in records) for alias,field in cols.items()}}
check([total(kept)],expected("source"),"seven cleaned totals")
def group(field):
    groups = defaultdict(list)
    for r in kept:
        groups[r[field]].append(r)
    return [total(v,k) for k,v in groups.items()]
def ranked(floor):
    eligible = [g for g in group("carrier") if g["scheduled"]>=floor]
    eligible.sort(key=lambda x:(-x["cancel"]/x["scheduled"],x["_id"]))
    return [dict(_id=g["_id"],scheduled=g["scheduled"],cancel=g["cancel"],
                 pct=round(100*g["cancel"]/g["scheduled"],3)) for g in eligible]
check(ranked(100000),expected("carriers"),"all qualifying carrier rates")
check(ranked(50000)[:3],expected("checks")[0]["floor50"],"sensitivity ranking")
check(sorted(group("airport"),key=lambda x:(-x["inbound"],x["_id"]))[:5],
      expected("airports"),"top five destination totals")
check([len(group(k)) for k in ("carrier","airport","month")],[17,371,12],"coverage")
