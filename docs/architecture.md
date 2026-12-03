# Architecture

Dockstart uses three services in development and two in production. The
guiding rule is that each service has one responsibility and talks to the
others over the Compose network.

## Services

| Service    | Image / build              | Responsibility                              |
| ---------- | -------------------------- | ------------------------------------------- |
| `db`       | `postgres:16-alpine`       | Stores application data on a named volume   |
| `backend`  | `backend/Dockerfile`       | Express API and Sequelize models            |
| `frontend` | `frontend/Dockerfile`      | Vite dev server with hot reload (dev only)  |
| `app`      | `backend/Dockerfile`       | API + built React client (production only)  |

## Development data flow

```text
Browser ──> localhost:5174 (Vite, container port 5173)
               │  /api/* is proxied
               ▼
            backend:8080 (Express, node --watch)
               │  Sequelize with DATABASE_URL
               ▼
            db:5432 (PostgreSQL)
```

- The browser never resolves the Docker service name `backend`. It only talks
  to `localhost:5174` (`FRONTEND_PORT`), and Vite proxies `/api` inside the
  Docker network.
- `backend` and `db` use their service names on the Compose network.
- Source folders are bind-mounted for hot reload. `node_modules` lives in
  named volumes so the host folder does not overwrite the image dependencies.

## Production data flow

```text
Browser ──> localhost:3000 (Express)
               ├── /api/*        -> API routes
               └── everything else -> built React client (SPA fallback)
               │
               ▼
            db:5432 (PostgreSQL, not published)
```

- The production image is multi-stage: it builds the React client, installs
  only runtime backend dependencies, and copies both into a small final image.
- The final container runs as the unprivileged `node` user.
- Only `app` is published to the host. The database has no host port in the
  production Compose file.
- Because the client and API share one origin, the browser needs no CORS
  configuration and no internal Docker hostname.

## URL configuration

There are three different addresses, and confusing them is the most common
source of Docker networking bugs:

| Setting                 | Where it is used                 | Value in Compose                 |
| ----------------------- | -------------------------------- | -------------------------------- |
| `VITE_API_BASE_URL`     | Browser code                     | empty (same origin)              |
| `VITE_API_PROXY_TARGET` | Vite dev server (Node)           | `http://backend:8080`            |
| `DATABASE_URL`          | Backend (Node)                   | `...@db:5432/...`                |

`VITE_API_BASE_URL` must always be an address the user's browser can reach.
Never put `http://backend:8080` there; that name only exists inside Docker.

## Performance choices

- **Multi-stage builds** keep npm and development tooling out of the runtime
  image. Only production dependencies and runtime source files are copied.
- **BuildKit npm cache mounts** make dependency installs faster on rebuilds;
  the frontend production build is also cached between image builds.
- **Gzip compression** is applied to responses larger than 1 KB.
- **Content-hashed Vite assets** are served with a one-year immutable cache;
  `index.html` is served with `no-cache` so deployments are picked up.
- **API responses** use `Cache-Control: no-store` so proxies do not serve stale
  posts.
- **Request bodies** are capped at 16 KB.
- **CI** cancels superseded runs, caches npm downloads, and has job timeouts.

## Database and persistence

- PostgreSQL stores data in the named volume `dockstart_db_data`
  (`dockstart-prod_db_data` for production).
- `docker compose down` stops and removes containers but keeps the volume.
- `docker compose down -v` removes the volume and therefore the data.
- Sequelize `sync({ force: false })` creates missing tables on startup and
  leaves existing data alone.

## Configuration and secrets

- Compose reads the root `.env` file. `.env` is gitignored.
- `.env.example` contains safe local defaults and documents each variable.
- No credentials are baked into images, source code, or documentation.
- `DB_SSL` is off for local PostgreSQL and can be enabled for managed
  providers that require TLS.

## CI

The GitHub Actions workflow has three jobs:

1. **Backend** — lint and API tests against a PostgreSQL service container.
2. **Frontend** — lint and production build.
3. **Docker** — validate Compose files, build both development images, start
   the production stack, smoke test the API and client, restart the database,
   and verify that a created post survived.

The CI uses the same commands documented in the README. It is intentionally
small enough to read and adapt.
