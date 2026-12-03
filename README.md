# Dockstart

[![CI](https://github.com/UbaidUrRehmaanDar/dockstart/actions/workflows/ci.yml/badge.svg)](https://github.com/UbaidUrRehmaanDar/dockstart/actions/workflows/ci.yml)

A Docker-first full-stack starter template: React, Express, and PostgreSQL
running as one reproducible development environment, with a production
configuration and a CI pipeline included.

Dockstart is for developers and students who want to skip the repetitive
setup of a web application and start from a stack that already works
end to end. It is a template, not a product: the demo feature is deliberately
small so it is easy to understand, replace, and extend.

> Based on the MIT-licensed
> [CUNYTechPrep project-starter](https://github.com/CUNYTechPrep/project-starter).
> See [NOTICE.md](./NOTICE.md) for attribution and a list of changes.

## What you get

- A React + Vite client with routing and Bootstrap styling
- An Express REST API with Sequelize models and CRUD routes
- A PostgreSQL database with persistent Docker storage
- Development Compose setup with source mounting and hot reload
- Production Compose setup with one unprivileged app container
- Gzip compression and long-lived caching for hashed static assets
- Environment configuration with safe examples and no committed secrets
- GitHub Actions CI: lint, API tests, client build, Docker builds,
  and a production smoke test
- Database backup and restore scripts
- Setup and architecture documentation

## Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 18, Vite 5, React Router 6, Bootstrap 5   |
| Backend  | Node.js 20, Express 4, Sequelize 6, Morgan      |
| Database | PostgreSQL 16                                   |
| Infra    | Docker, Docker Compose, GitHub Actions           |

## Architecture

### Development

```text
Browser
  │  http://localhost:5174
  ▼
frontend (Vite dev server)
  │  proxy: /api -> http://backend:8080
  ▼
backend (Express + node --watch)
  │  postgresql://...@db:5432/dockstart
  ▼
db (PostgreSQL, volume-backed)
```

### Production

```text
Browser
  │  http://localhost:3000
  ▼
app (Express: serves the built React client and /api)
  │  postgresql://...@db:5432/dockstart
  ▼
db (PostgreSQL, volume-backed, not published to the host)
```

Three different URLs are intentionally kept separate:

1. **Browser-facing API URL** — `VITE_API_BASE_URL`. Empty by default, which
   means the browser calls `/api` on the same origin.
2. **Vite proxy target** — `VITE_API_PROXY_TARGET`, a Docker-internal address
   (`http://backend:8080`) used only by the dev server.
3. **Backend database URL** — `DATABASE_URL`, which uses the Compose service
   name `db`, not `localhost`, when the backend runs in a container.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker
  Engine with Compose v2 (`docker compose version`)
- Git
- Node.js 20 or 22 only if you want to run lint and tests on your host

Check your tools:

```bash
docker --version
docker compose version
node --version   # optional, for host-run tests/lint
```

## Quick start (development)

```bash
git clone https://github.com/UbaidUrRehmaanDar/dockstart.git
cd dockstart
cp .env.example .env
docker compose up --build
```

Then open:

- Frontend: <http://localhost:5174>
- API health: <http://localhost:8080/api/health>
- API posts: <http://localhost:8080/api/micro_posts>

Development ports are bound to `127.0.0.1`, so they are reachable from your
machine but not exposed to your local network.

The first start builds the images and initializes the database. Later starts
are much faster.

### Stop the application

```bash
docker compose down
```

This keeps the database volume. To stop and delete the database as well:

```bash
docker compose down -v
```

### Useful Compose commands

```bash
docker compose ps                 # service status and health
docker compose logs -f backend    # follow backend logs
docker compose logs -f frontend   # follow Vite logs
docker compose logs -f db         # follow PostgreSQL logs
docker compose restart backend    # restart one service
docker compose build              # rebuild after dependency changes
```

## Environment configuration

Docker Compose reads variables from the root `.env` file. Start from the
example:

```bash
cp .env.example .env
```

| Variable            | Purpose                                                    |
| ------------------- | ---------------------------------------------------------- |
| `POSTGRES_USER`     | Database user created by the Postgres container            |
| `POSTGRES_PASSWORD` | Database password (change it; never commit it)             |
| `POSTGRES_DB`       | Database name                                             |
| `POSTGRES_PORT`     | Host port for the dev database (default `5433`)            |
| `BACKEND_PORT`      | Host port for the dev API (default `8080`)                 |
| `FRONTEND_PORT`     | Host port for the Vite dev server (default `5174`)         |
| `APP_PORT`          | Host port for the production app (default `3000`)          |
| `VITE_API_BASE_URL` | Browser-facing API origin; empty means same origin         |
| `DB_SSL`            | `true` for managed databases that require TLS              |
| `DB_LOGGING`        | `true` to print SQL statements                             |
| `VITE_USE_POLLING`  | `true` if hot reload misses changes inside Docker          |

Notes:

- Use a URL-safe password (letters, digits, `-`, `_`) in `.env`, because it is
  assembled into the `DATABASE_URL` connection string.
- PostgreSQL applies `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB`
  only when the volume is first created. If you change them later, reset the
  database volume with `./scripts/db-reset.sh`.
- `.env` is gitignored. Only `.env.example` files are committed.
- If you run the backend on your host instead of in Docker, use
  `backend/.env.example`; its database URL points at `localhost`.

## The demo application

The demo is a small post board that proves the full stack is wired together:

- `GET /api/micro_posts` lists posts from PostgreSQL
- `POST /api/micro_posts` creates a post
- `GET /api/micro_posts/:id` shows one post
- `PUT /api/micro_posts/:id` updates a post
- `DELETE /api/micro_posts/:id` deletes a post
- `GET /api/health` checks that the API and database are reachable

Create a post in the UI, stop the stack with `docker compose down`, start it
again with `docker compose up`, and the post will still be there.

## Database persistence, backup, and restore

PostgreSQL data lives in the named Docker volume `dockstart_db_data`
(`dockstart-prod_db_data` for the production Compose file). Removing
containers does not remove the volume; `docker compose down -v` does.

### Back up

```bash
./scripts/db-backup.sh
```

The dump is written to `backups/dockstart-<timestamp>.sql`. For the production
stack:

```bash
COMPOSE_FILE=docker-compose.prod.yml ./scripts/db-backup.sh
```

### Restore

```bash
./scripts/db-restore.sh backups/dockstart-<timestamp>.sql
```

### Reset

```bash
./scripts/db-reset.sh
```

See [docs/database.md](./docs/database.md) for details.

## Production configuration

The production Compose file builds a single app image containing the Express
API and the compiled React client, plus a PostgreSQL service. The database is
not published to the host.

```bash
cp .env.example .env
# Edit .env and set a strong POSTGRES_PASSWORD
docker compose -f docker-compose.prod.yml up -d --build
```

Open <http://localhost:3000>. Check the health endpoint:

```bash
curl http://localhost:3000/api/health
```

The app port is published on all host interfaces so it can sit behind a
reverse proxy; the database port is not published at all.

Stop it with:

```bash
docker compose -f docker-compose.prod.yml down
```

The production image runs as the unprivileged `node` user and includes a
container health check. This is a production-oriented local configuration,
not a complete hosting solution: for a public deployment, put it behind TLS
(e.g. a reverse proxy such as Caddy, Traefik, or a cloud load balancer) and
use managed secrets.

## Tests

### Backend API tests

The tests use Node's built-in test runner and `supertest`, and they run
against a separate PostgreSQL database. The development database container
creates `dockstart_test` automatically on first initialization. Start the
database first (`docker compose up -d db`), then:

```bash
cp backend/.env.test.example backend/.env.test
cd backend
npm ci
npm test
```

The test file refuses to run unless the database name contains `test`.

### Linting and builds on the host

```bash
cd backend && npm ci && npm run lint
cd ../frontend && npm ci && npm run lint && npm run build
```

### Smoke test against a running stack

```bash
./scripts/smoke-test.sh
```

For the production stack, point it at the app port:

```bash
API_URL=http://localhost:3000 ./scripts/smoke-test.sh
```

## CI pipeline

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests:

1. **Backend** — install dependencies, lint, start a PostgreSQL service, and
   run the API tests.
2. **Frontend** — install dependencies, lint, and build the client.
3. **Docker** — validate both Compose files, build the development images,
   start the production stack, smoke test the API and client, restart the
   database, and verify that data persisted.

## Project structure

```text
.
├── backend/
│   ├── controllers/        # Express routers (health + micro posts)
│   ├── models/             # Sequelize models, auto-loaded by *.model.js
│   ├── test/               # Node test runner + supertest tests
│   ├── app.js              # Express app definition
│   ├── server.js           # database connect, listen, graceful shutdown
│   └── Dockerfile          # development and production stages
├── frontend/
│   ├── src/
│   │   ├── api.js          # browser-facing API URL helper
│   │   ├── components/     # shared UI components
│   │   └── pages/          # routed pages
│   ├── vite.config.js      # dev server and /api proxy
│   └── Dockerfile          # development image (Vite)
├── database/init/          # Postgres init scripts (creates test database)
├── scripts/                # backup, restore, reset, smoke test
├── docs/                   # architecture and database notes
├── docker-compose.yml      # development stack
├── docker-compose.prod.yml # production-style stack
└── .github/workflows/ci.yml
```

## Customize the template

1. **Rename the app** — update `frontend/index.html` and the navbar in
   `frontend/src/App.jsx`.
2. **Add a model** — create `backend/models/Thing.model.js` exporting an init
   function. It is loaded automatically and its table is created on startup.
3. **Add API routes** — create a controller in `backend/controllers/` and
   mount it in `backend/controllers/index.js`.
4. **Add pages** — add a component in `frontend/src/pages/` and a route in
   `frontend/src/App.jsx`.
5. **Replace the demo** — remove the `MicroPost` model, controller, pages, and
   components once your own feature works.
6. **Point at a managed database** — set `DATABASE_URL` and `DB_SSL=true` in
   the environment used by your deployment.

After changing a `package.json`, rebuild and refresh the dependency volumes
(the database volume is left untouched):

```bash
docker compose down
docker compose build
docker volume rm dockstart_backend_node_modules dockstart_frontend_node_modules
docker compose up
```

## Troubleshooting

| Problem                          | Fix                                                                 |
| -------------------------------- | ------------------------------------------------------------------- |
| Port already in use              | Change `FRONTEND_PORT`, `BACKEND_PORT`, or `APP_PORT` in `.env`      |
| Backend waits for database       | Wait for the `db` health check, or run `docker compose logs db`      |
| Hot reload does not detect edits | Set `VITE_USE_POLLING=true` in `.env` and restart                    |
| New npm package not found        | Rebuild and remove the node_modules volumes (see above)              |
| Database seems empty             | You may have run `docker compose down -v`; the volume was deleted    |
| Need a clean database            | `./scripts/db-reset.sh`                                              |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Issues and pull requests are welcome.

## License and attribution

Dockstart is released under the [MIT License](./LICENSE). It is derived from
the CUNYTechPrep project-starter, also MIT-licensed; the original copyright
notice is preserved. See [NOTICE.md](./NOTICE.md) for the upstream commit and
the list of changes made for Dockstart.
