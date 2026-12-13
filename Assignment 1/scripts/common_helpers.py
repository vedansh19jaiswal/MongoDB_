"""Shared helpers for JSON conversion and query execution."""
import json, re, datetime as dt

def _hook(o):
    if isinstance(o, dict) and set(o) == {"$date"}:
        return dt.datetime.fromisoformat(o["$date"].replace("Z", ""))
    return o

def from_ext_json(text):
    return json.loads(text, object_hook=_hook)

def to_ext(o):
    if isinstance(o, dt.datetime):
        return {"$date": o.strftime("%Y-%m-%dT%H:%M:%SZ")}
    if isinstance(o, dict):
        return {k: to_ext(v) for k, v in o.items()}
    if isinstance(o, list):
        return [to_ext(v) for v in o]
    return o

def spec_to_obj(spec):
    return json.loads(json.dumps(spec), object_hook=_hook)

def js(o, indent=2):
    s = json.dumps(o, indent=indent)
    return re.sub(r'\{\s*"\$date":\s*"([^"]+)"\s*\}', r'ISODate("\1")', s)

def to_mongosh(q):
    c, op = q["collection"], q["op"]
    if op == "find":
        parts = f'db.{c}.find({js(q.get("filter", {}), 0)}, {js(q.get("projection", {}), 0)})'
        if q.get("sort"): parts += f'.sort({js(q["sort"], 0)})'
        if q.get("limit"): parts += f'.limit({q["limit"]})'
        return parts + ";"
    if op == "count":
        return f'db.{c}.countDocuments({js(q.get("filter", {}), 0)});'
    if op == "aggregate":
        return f'db.{c}.aggregate({js(q["pipeline"])});'
    raise ValueError(op)

def run(db, q):
    c, op = db[q["collection"]], q["op"]
    q = spec_to_obj(q)
    if op == "find":
        cur = c.find(q.get("filter", {}), q.get("projection") or None)
        if q.get("sort"): cur = cur.sort(list(q["sort"].items()))
        if q.get("limit"): cur = cur.limit(q["limit"])
        return list(cur)
    if op == "count":
        return [{"count": c.count_documents(q.get("filter", {}))}]
    return list(c.aggregate(q["pipeline"]))

def fmt_rows(rows, maxrows=25):
    def d(x):
        return json.dumps(x, default=lambda o: o.strftime("%Y-%m-%d %H:%M") if isinstance(o, dt.datetime) else str(o), ensure_ascii=False)
    out = [d(r) for r in rows[:maxrows]]
    if len(rows) > maxrows: out.append(f"... ({len(rows)-maxrows} more rows)")
    return "\n".join(out)
