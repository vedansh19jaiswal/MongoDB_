// Run once from Assignment 1 with standalone mongosh on a fresh local database.
{
  const d = db.getSiblingDB("BDA-k");
  const files = require("fs");
  const names = ["customers","products","orders"];
  const present = d.getCollectionNames();
  if (names.some(n => present.includes(n))) {
    throw new Error("Existing RetailKart collections found. Import stopped before writing.");
  }
  const docs = names.map(name => EJSON.parse(files.readFileSync(name+"_clean.json","utf8")));
  for (const [i,name] of names.entries()) {
    d.createCollection(name);
    const collection = d.getCollection(name);
    collection.insertMany(docs[i]);
    print(name, collection.countDocuments({}));
  }
}
