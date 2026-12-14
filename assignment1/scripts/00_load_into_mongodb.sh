#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mongosh --quiet --file queries/00_create_insert.js
