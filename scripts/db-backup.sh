#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"
BACKUP_DIR="${BACKUP_DIR:-backups}"

mkdir -p "$BACKUP_DIR"

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
backup_file="$BACKUP_DIR/dockstart-$timestamp.sql"

# pg_dump runs inside the database container, so the credentials never appear
# in the shell history or in the backup command line on the host.
# --clean --if-exists makes the dump restorable into an existing database
# without manual cleanup first.
docker compose -f "$COMPOSE_FILE" exec -T db \
  sh -c 'pg_dump --clean --if-exists -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$backup_file"

echo "Database backup written to $backup_file"
