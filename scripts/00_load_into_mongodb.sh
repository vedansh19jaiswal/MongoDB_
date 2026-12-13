#!/usr/bin/env bash
# Load clean collections into MongoDB. Set MONGODB_URI in a local .env file; never commit credentials.
set -euo pipefail
source .env
for c in customers products orders; do
  mongoimport --uri "$MONGODB_URI" --db bdma_a1 --collection "$c" --drop --jsonArray --file "data/${c}_clean.json"
done
mongosh "$MONGODB_URI" --quiet --eval 'const d=db.getSiblingDB("bdma_a1"); printjson({customers:d.customers.countDocuments(), products:d.products.countDocuments(), orders:d.orders.countDocuments()})'
# Run query file: mongosh "$MONGODB_URI" --file scripts/queries.js
