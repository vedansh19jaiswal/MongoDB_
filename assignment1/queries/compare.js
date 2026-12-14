var rk = db.getSiblingDB("RetailKart_A1_Review")
for (const name of ["customers","products","orders"]) {
  const ordered = database => database.getCollection(name)
    .find({}).sort({_id:1}).toArray()
  const fresh = ordered(rk)
  const original = ordered(db.getSiblingDB("BDA-k"))
  const canonical = row => JSON.stringify(row,
    (k,v)=>v && typeof v==="object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a],[b])=>
          a.localeCompare(b))) : v)
  print(name, fresh.length, "equal to BDA-k:",
    canonical(fresh)===canonical(original))
}