#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <backup.sql>"
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"
backup_file="$1"

if [ ! -f "$backup_file" ]; then
  echo "Backup file not found: $backup_file"
  exit 1
fi

read -r -p "Restore $backup_file into the running database? [y/N] " answer
case "$answer" in
  y | Y) ;;
  *)
    echo "Restore cancelled"
    exit 1
    ;;
esac

docker compose -f "$COMPOSE_FILE" exec -T db \
  sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < "$backup_file"

echo "Restore completed from $backup_file"
