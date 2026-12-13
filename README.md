# RetailKart — BDMA Assignment 1

MongoDB assignment project using a retail / quick-commerce dataset.

## Database
- MongoDB database: `BDA-k`
- Collections: `customers`, `products`, `orders`
- Counts observed in MongoDB Compass: 200 customers, 40 products, 1,485 orders.

## Repository contents
- Root-level `*_raw.json` and `*_clean.json` files: source datasets currently committed.
- `documentation/`: data dictionary, relationship design, and validation log.
- `queries/`: MongoDB commands used during the assignment.
- `screenshots/`: evidence captured from MongoDB Compass.
- `outputs/`: exported query outputs.

## Data model
- Orders reference customers through `customer_id`.
- Each order embeds an `items` array.
- Each embedded item contains `product_id`, `qty`, and `unit_price`; `product_id` is intended to reference `products._id`.

## Reproducibility
Import the cleaned JSON files into a MongoDB database named `BDA-k`, using collections named `customers`, `orders`, and `products`. The original raw files are retained for comparison.

A generation script has not yet been added. Do not treat the existing JSON files as reproducible from a script until the original generator is located or a verified generator is created.

## AI assistance disclosure
AI assistance was used to help prepare and document this assignment. Dataset provenance and any generation-script details will be documented when verified.

## Evidence
MongoDB Compass screenshots will be stored under `screenshots/`, organized by task. Query scripts and written findings will be maintained alongside them.
