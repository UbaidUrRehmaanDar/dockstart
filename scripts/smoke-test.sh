#!/usr/bin/env bash
set -euo pipefail

# Checks that the stack is running and that the API can read and write data.
API_URL="${API_URL:-http://localhost:8080}"

echo "Checking $API_URL/api/health"
curl -fsS "$API_URL/api/health"
echo

echo "Creating a test post"
curl -fsS -X POST "$API_URL/api/micro_posts" \
  -H "Content-Type: application/json" \
  -d '{"content":"Dockstart smoke test post"}'
echo

echo "Listing posts"
curl -fsS "$API_URL/api/micro_posts"
echo

echo "Smoke test passed"
