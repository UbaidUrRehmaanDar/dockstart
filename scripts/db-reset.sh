#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"

echo "This deletes the Compose containers and the database volume."
read -r -p "Type 'reset' to continue: " answer
if [ "$answer" != "reset" ]; then
  echo "Reset cancelled"
  exit 1
fi

docker compose -f "$COMPOSE_FILE" down -v
echo "Database volume removed. The next start creates an empty database."
