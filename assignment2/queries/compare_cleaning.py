"""Optional comparison. Supply a JSON array or typed NDJSON exported from MongoDB."""
import json, re, sys
from pathlib import Path
text = Path(sys.argv[1]).read_text(encoding="utf-8-sig")
rows = json.loads(text) if text.lstrip().startswith("[") else [json.loads(s) for s in text.splitlines() if s.strip()]
fields = "arr_flights arr_cancelled arr_diverted arr_del15 arr_delay carrier_delay weather_delay nas_delay security_delay late_aircraft_delay".split()
def valid(r):
    v = [r.get(f) for f in fields]
    return (r.get("month") in range(1,13)
            and re.fullmatch("[A-Z0-9]{2}",r.get("carrier") or "")
            and re.fullmatch("[A-Z]{3}",r.get("airport") or "")
            and all(type(x) in (float,int) and x >= 0 for x in v)
            and sum(v[1:4]) <= v[0] and sum(v[5:]) == v[4])
year = [r for r in rows if r.get("year")==2021]
keep = [r for r in year if valid(r)]
keys = {(r["month"],r["carrier"],r["airport"]) for r in keep}
if not keep or len(keys)!=len(keep):
    raise ValueError("Check coverage and duplicate keys")
print("Input, retained, excluded:",len(year),len(keep),len(year)-len(keep))
print("Flights, cancelled, late aircraft minutes:",*[sum(r[k] for r in keep) for k in ("arr_flights","arr_cancelled","late_aircraft_delay")])
with open(sys.argv[2],"x",encoding="utf8") as out:
    for r in keep:
        print(json.dumps(r),file=out)
