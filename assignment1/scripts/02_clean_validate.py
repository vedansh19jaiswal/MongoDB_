"""Validate raw data, clean it, re-validate. Writes data/*_clean.json and data/CLEANING_LOG.md."""
import json, os, datetime as dt, collections
from common_helpers import to_ext
D = os.path.join(os.path.dirname(__file__), "..", "data")
load = lambda n: json.load(open(os.path.join(D, f"{n}_raw.json")))
customers, products, orders = load("customers"), load("products"), load("orders")
AS_OF = dt.datetime(2026, 12, 13)
CANON_CATS = {"dairy":"Dairy","snacks":"Snacks","beverages":"Beverages","fresh produce":"Fresh Produce","staples":"Staples","personal care":"Personal Care","household":"Household","frozen":"Frozen"}
def parse_ts(s):
    for f in ("%Y-%m-%d %H:%M:%S", "%d/%m/%Y %H:%M"):
        try: return dt.datetime.strptime(s, f)
        except ValueError: pass
    return None
def checks(customers, products, orders, clean=False):
    cid={c["_id"] for c in customers}; pid={p["_id"] for p in products}; ids=collections.Counter(o["_id"] for o in orders); r={}
    r["duplicate order _ids (extra copies)"]=sum(v-1 for v in ids.values() if v>1)
    r["product categories not in canonical list"]=sum(p["category"] not in CANON_CATS.values() for p in products)
    r["customers: city not 'Gurugram' (variants)"]=sum(c["city"] not in (None,"Gurugram","Unknown") for c in customers)
    r["customers: city missing"]=sum(c["city"] is None for c in customers)
    r["orders: status not in {Delivered, Cancelled, Returned}"]=sum(o["status"] not in ("Delivered","Cancelled","Returned") for o in orders)
    if clean:
        r["orders: order_ts in non-ISO format (dd/mm/yyyy)"]=sum(not isinstance(o["order_ts"],dt.datetime) for o in orders)
        r["orders: order_ts after 2026-12-13 (future)"]=sum(o["order_ts"]>AS_OF for o in orders)
        r["items: qty stored as string"]=sum(not isinstance(i["qty"],int) for o in orders for i in o["items"])
        r["orders: order_total != sum(qty*unit_price)"]=sum(o["order_total"]!=sum(i["qty"]*i["unit_price"] for i in o["items"]) for o in orders)
    else:
        r["orders: order_ts in non-ISO format (dd/mm/yyyy)"]=sum("/" in o["order_ts"] for o in orders)
        r["orders: order_ts after 2026-12-13 (future)"]=sum((parse_ts(o["order_ts"]) or AS_OF)>AS_OF for o in orders)
        r["items: qty stored as string"]=sum(isinstance(i["qty"],str) for o in orders for i in o["items"])
        r["orders: order_total != sum(qty*unit_price) (as stored)"]=sum(o["order_total"]!=sum(int(i["qty"])*i["unit_price"] for i in o["items"]) for o in orders)
    r["items: qty <= 0"]=sum(int(i["qty"])<=0 for o in orders for i in o["items"])
    r["items: unit_price <= 0"]=sum(i["unit_price"]<=0 for o in orders for i in o["items"])
    r["orders: customer_id with no matching customer"]=sum(o["customer_id"] not in cid for o in orders)
    r["items: product_id with no matching product"]=sum(i["product_id"] not in pid for o in orders for i in o["items"])
    r["orders: with zero items"]=sum(len(o["items"])==0 for o in orders)
    r["delivered orders with null delivery_minutes (valid-missing check)"]=sum(o["status"].lower()=="delivered" and o["delivery_minutes"] is None for o in orders)
    r["cancelled orders with a delivery_minutes value"]=sum(o["status"].lower()=="cancelled" and o["delivery_minutes"] is not None for o in orders)
    r["duplicate customer IDs"] = len(customers) - len(cid)
    r["duplicate product IDs"] = len(products) - len(pid)
    r["catalogue price or MRP invalid"] = sum(not (0 < p["unit_price"] <= p["mrp"]) for p in products)
    r["invalid customer segment"] = sum(c["segment"] not in ("Regular","Student","Premium") for c in customers)
    r["unexpected payment mode"] = sum(o["payment_mode"] not in ("UPI","Card","COD","Wallet") for o in orders)
    r["non-cancelled duration outside 8-35 minutes"] = sum(
        o["status"].lower() != "cancelled" and
        (type(o.get("delivery_minutes")) is not int or not 8 <= o["delivery_minutes"] <= 35)
        for o in orders)
    r["missing delivery field"] = sum("delivery_minutes" not in o for o in orders)
    signup = {c["_id"]: c["signup_date"] if clean else dt.datetime.strptime(c["signup_date"], "%Y-%m-%d") for c in customers}
    r["orders before known signup"] = sum(
        (o["order_ts"] if clean else parse_ts(o["order_ts"])) < signup[o["customer_id"]]
        for o in orders if o["customer_id"] in signup)
    r["missing or blank names"] = sum(not x.get("name","").strip() for x in customers+products)
    r["duplicate product within basket"] = sum(len(o["items"]) != len({i["product_id"] for i in o["items"]}) for o in orders)
    return r
before=checks(customers,products,orders); n_before={"customers":len(customers),"products":len(products),"orders":len(orders)}; actions=[]
for p in products: p["category"]=CANON_CATS[p["category"].strip().lower()]
actions.append("Products: trimmed whitespace and mapped category spelling/case variants to 8 canonical names.")
for c in customers:
    if c["city"] is None: c["city"]="Unknown"
    elif c["city"].strip().lower() in ("gurgaon","gurugram"): c["city"]="Gurugram"
    c["signup_date"]=dt.datetime.strptime(c["signup_date"],"%Y-%m-%d")
actions.append("Customers: city variants standardized; missing city -> Unknown; signup_date stored as a date.")
seen={}; deduped=[]
for o in orders:
    if o["_id"] in seen:
        if seen[o["_id"]] != o: raise ValueError("Conflicting order ID")
        continue
    seen[o["_id"]] = o; deduped.append(o)
dropped={"duplicate copies":len(orders)-len(deduped)}; orders=deduped
for o in orders: o["status"]=o["status"].strip().capitalize()
pmap={p["_id"]:p for p in products}; cid={c["_id"] for c in customers}; fixed=collections.Counter(); kept=[]
for o in orders:
    ts=parse_ts(o["order_ts"])
    if ts is None or ts>AS_OF:
        dropped["future/unparseable order_ts (cannot repair)"]=dropped.get("future/unparseable order_ts (cannot repair)",0)+1; continue
    if "/" in o["order_ts"]: fixed["order_ts: dd/mm/yyyy converted to datetime"]+=1
    o["order_ts"]=ts
    if o["customer_id"] not in cid:
        dropped["orders with unknown customer_id (cannot repair)"]=dropped.get("orders with unknown customer_id (cannot repair)",0)+1; continue
    items=[]
    for i in o["items"]:
        if isinstance(i["qty"],str): i["qty"]=int(i["qty"]); fixed["items: qty string -> int"]+=1
        if i["qty"]<=0: fixed["items removed: qty <= 0"]+=1; continue
        if i["product_id"] not in pmap: fixed["items removed: unknown product_id"]+=1; continue
        if i["unit_price"]<=0: i["unit_price"]=pmap[i["product_id"]]["unit_price"]; fixed["items: unit_price 0 -> catalogue price"]+=1
        items.append(i)
    if not items: dropped["orders left with zero valid items"]=dropped.get("orders left with zero valid items",0)+1; continue
    o["items"]=items; tot=sum(i["qty"]*i["unit_price"] for i in items)
    if tot!=o["order_total"]: fixed["orders: order_total recomputed from items"]+=1
    o["order_total"]=tot; kept.append(o)
orders=kept; after=checks(customers,products,orders,clean=True); n_after={"customers":len(customers),"products":len(products),"orders":len(orders)}
if any(after.values()): raise ValueError(after)
for name,data in [("customers",customers),("products",products),("orders",orders)]:
    json.dump(to_ext(data),open(os.path.join(D,f"{name}_clean.json"),"w"),indent=1)
L=["# Cleaning & Validation Log (Assignment 1)","","Raw data is SYNTHETIC with injected defects (see 01_generate_raw.py). Counts below are measured by 02_clean_validate.py.","","## Record counts","| Collection | Raw | Clean |","|---|---|---|"]
L += [f"| {k} | {n_before[k]} | {n_after[k]} |" for k in n_before]
L += ["","## Checks: before vs after","| Check | Before | After |","|---|---|---|"]
for k in before: L.append(f"| {k} | {before[k]} | {after.get(k,after.get(k.replace(' (as stored)',''),'n/a'))} |")
L += ["","## Records removed (unrepairable)","| Reason | Orders removed |","|---|---|"]+[f"| {k} | {v} |" for k,v in dropped.items()]
L += ["","## Records repaired","| Repair | Count |","|---|---|"]+[f"| {k} | {v} |" for k,v in fixed.items()]
L += ["","## Other actions"]+[f"- {a}" for a in actions]
L += ["","## Deliberate non-actions","- delivery_minutes null for cancelled orders is valid; it is not imputed.","- Large orders were not removed as outliers.","- Removed orders are not recoverable from the clean file; raw files are retained."]
open(os.path.join(D,"CLEANING_LOG.md"),"w").write("\n".join(L)); print("\n".join(L))
