# Database guide

Dockstart uses PostgreSQL 16 in a container with a named volume. This keeps
data across container restarts and rebuilds.

## Volume names

Compose prefixes volume names with the project name declared in the Compose
file:

| Stack      | Compose file                | Volume name             |
| ---------- | --------------------------- | ----------------------- |
| Development | `docker-compose.yml`        | `dockstart_db_data`     |
| Production  | `docker-compose.prod.yml`   | `dockstart-prod_db_data` |

List them with:

```bash
docker volume ls | grep dockstart
```

## What keeps data and what deletes it

| Command                              | Containers | Database data |
| ------------------------------------ | ---------- | ------------- |
| `docker compose restart`             | restarted  | kept          |
| `docker compose down`                | removed    | kept          |
| `docker compose down -v`             | removed    | **deleted**   |
| `docker compose up --build`          | recreated  | kept          |
| Removing an individual container     | removed    | kept          |

## Backup

Back up the development database:

```bash
./scripts/db-backup.sh
```

Back up the production database:

```bash
COMPOSE_FILE=docker-compose.prod.yml ./scripts/db-backup.sh
```

The script runs `pg_dump` inside the database container and writes
`backups/dockstart-<timestamp>.sql`. The `backups/` folder is gitignored.

To copy a backup elsewhere:

```bash
cp backups/dockstart-*.sql /path/to/safe/storage/
```

## Restore

Stop writing to the database, then restore:

```bash
./scripts/db-restore.sh backups/dockstart-<timestamp>.sql
```

Restore into the production stack:

```bash
COMPOSE_FILE=docker-compose.prod.yml ./scripts/db-restore.sh backups/dockstart-<timestamp>.sql
```

The script asks for confirmation and uses `ON_ERROR_STOP=1`, so a broken dump
fails loudly instead of leaving a half-restored database.

## Reset

To delete all containers and database data and start fresh:

```bash
./scripts/db-reset.sh
```

Or manually:

```bash
docker compose down -v
docker compose up --build
```

## The test database

The development database container creates a second database named
`dockstart_test` on first initialization. Backend tests use it so they never
touch your development data.

The init script is `database/init/01-create-test-db.sql`. It only runs when
the PostgreSQL volume is empty. If you change the database user or want a
different test database name, update `backend/.env.test.example` and the init
script, then reset the volume.

PostgreSQL also applies `POSTGRES_USER`, `POSTGRES_PASSWORD`, and
`POSTGRES_DB` only on first initialization. Changing them in `.env` later
does not change the existing database; reset the volume if you need to.

## Connecting manually

With the development stack running:

```bash
docker compose exec db psql -U dockstart -d dockstart
```

Or from your host using the published port:

```bash
psql postgresql://dockstart:dockstart@localhost:5433/dockstart
```

Use the values from your `.env` file. The host port is `POSTGRES_PORT`
(default `5433`). The production stack does not publish the database port;
use `docker compose exec` if you need access.
