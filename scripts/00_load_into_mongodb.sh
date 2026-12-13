#!/usr/bin/env bash
# Load the CLEAN collections into MongoDB (local or Atlas). Put MONGODB_URI in .env (never commit it).
set -euo pipefail
source .env            # defines MONGODB_URI
for c in customers products orders; do
  mongoimport --uri "$MONGODB_URI" --db bdma_a1 --collection "$c" --drop --jsonArray --file "data/\${c}_clean.json"
done
mongosh "$MONGODB_URI" --quiet --eval 'const d=db.getSiblingDB("bdma_a1"); printjson({customers:d.customers.countDocuments(), products:d.products.countDocuments(), orders:d.orders.countDocuments()})'
# then: mongosh "$MONGODB_URI" --file scripts/queries.js
