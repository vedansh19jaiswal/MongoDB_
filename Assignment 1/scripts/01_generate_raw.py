"""Generate a SYNTHETIC quick-commerce dataset (dark store in Gurugram) with deliberately injected quality problems.
Seeded (default 42; pass another seed as argument) so anyone re-running with the same seed and Python 3.9+ gets byte-identical output. NOT real observations."""
import json, random, datetime as dt, os, sys
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 42
random.seed(SEED)
OUT = os.path.join(os.path.dirname(__file__), "..", "data")
CATS = {"Dairy": ["Milk 500ml", "Curd 400g", "Paneer 200g", "Butter 100g", "Cheese slices"],
        "Snacks": ["Chips 52g", "Namkeen 200g", "Biscuits 150g", "Popcorn 90g", "Cookies 120g"],
        "Beverages": ["Cola 750ml", "Orange juice 1L", "Cold coffee 200ml", "Energy drink 250ml", "Iced tea 500ml"],
        "Fresh Produce": ["Tomato 500g", "Onion 1kg", "Potato 1kg", "Banana 6pc", "Spinach 250g"],
        "Staples": ["Atta 5kg", "Rice 1kg", "Toor dal 1kg", "Sugar 1kg", "Cooking oil 1L"],
        "Personal Care": ["Shampoo 180ml", "Soap 3pk", "Toothpaste 150g", "Face wash 100ml", "Deodorant 150ml"],
        "Household": ["Detergent 1kg", "Dishwash 500ml", "Floor cleaner 1L", "Garbage bags 30pc", "Tissue 4pk"],
        "Frozen": ["Ice cream 500ml", "Frozen peas 500g", "Nuggets 400g", "Fries 420g", "Momos 10pc"]}
SECTORS = ["Sector 38", "Sector 45", "Sector 56", "Sector 29", "DLF Phase 3", "Golf Course Road", "Sohna Road", "Sector 49"]
SEGMENTS = ["Regular", "Premium", "Student"]
PAY = ["UPI", "Card", "COD", "Wallet"]
products = []
pid = 1
for cat, names in CATS.items():
    for n in names:
        price = round(random.choice([20, 35, 45, 60, 85, 120, 180, 250, 340, 480]) * random.uniform(0.8, 1.2))
        products.append({"_id": f"P{pid:03d}", "name": n, "category": cat, "unit_price": price, "mrp": round(price * 1.1)})
        pid += 1
customers = []
for i in range(1, 201):
    customers.append({"_id": f"C{i:03d}", "name": f"Customer {i:03d}", "city": "Gurugram",
                      "sector": random.choice(SECTORS), "segment": random.choices(SEGMENTS, [6, 2, 2])[0],
                      "signup_date": (dt.datetime(2026, 1, 1) + dt.timedelta(days=random.randint(0, 250))).strftime("%Y-%m-%d")})
orders = []
start = dt.datetime(2026, 9, 1)
for i in range(1, 1501):
    cust = random.choice(customers)["_id"]
    ts = start + dt.timedelta(days=random.randint(0, 59), hours=random.choices(range(7, 24), weights=[2,3,3,3,3,3,4,4,4,5,6,8,9,8,5,3,2])[0],
                              minutes=random.randint(0, 59), seconds=random.randint(0, 59))
    items = []
    for p in random.sample(products, random.randint(1, 5)):
        items.append({"product_id": p["_id"], "qty": random.choices([1, 2, 3, 4], [6, 3, 1, 1])[0], "unit_price": p["unit_price"]})
    total = sum(x["qty"] * x["unit_price"] for x in items)
    status = random.choices(["Delivered", "Cancelled", "Returned"], [90, 7, 3])[0]
    orders.append({"_id": f"O{i:05d}", "customer_id": cust, "order_ts": ts.strftime("%Y-%m-%d %H:%M:%S"), "status": status,
                   "payment_mode": random.choice(PAY),
                   "delivery_minutes": random.randint(8, 35) if status != "Cancelled" else None,
                   "items": items, "order_total": total})
for p in random.sample(products, 9):
    p["category"] = random.choice([p["category"].upper(), p["category"].lower() + " ", p["category"].lower()])
for c in random.sample(customers, 30): c["city"] = random.choice(["Gurgaon", "gurgaon ", "GURUGRAM"])
for c in random.sample(customers, 12): c["city"] = None
for o in random.sample(orders, 60): o["status"] = random.choice([o["status"].lower(), o["status"].upper()])
for o in random.sample(orders, 30):
    d = dt.datetime.strptime(o["order_ts"], "%Y-%m-%d %H:%M:%S"); o["order_ts"] = d.strftime("%d/%m/%Y %H:%M")
for o in random.sample(orders, 4): o["order_ts"] = "2027-03-15 10:00:00"
for o in random.sample(orders, 20): o["items"][0]["qty"] = str(o["items"][0]["qty"])
for o in random.sample(orders, 6): o["items"][0]["qty"] = -1
for o in random.sample(orders, 3): o["items"][0]["unit_price"] = 0
for o in random.sample(orders, 9): o["customer_id"] = f"C{random.randint(901, 999)}"
for o in random.sample(orders, 7): o["items"][-1]["product_id"] = "P999"
for o in random.sample(orders, 25): o["order_total"] = o["order_total"] + random.choice([-50, 50, 100])
orders += [json.loads(json.dumps(o)) for o in random.sample(orders, 15)]
random.shuffle(orders)
for name, data in [("customers", customers), ("products", products), ("orders", orders)]:
    with open(os.path.join(OUT, f"{name}_raw.json"), "w") as f: json.dump(data, f, indent=1)
print("seed =", SEED, {"customers": len(customers), "products": len(products), "orders_raw": len(orders)})
