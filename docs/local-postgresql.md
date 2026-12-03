# Running Dockstart without Docker (optional)

Docker Compose is the recommended workflow. This guide is for developers who
want to run the client, API, and database directly on their machine.

## 1. Install and prepare PostgreSQL

Install PostgreSQL 14 or newer, then create a user and database. The examples
below use a locally installed PostgreSQL on the default port `5432`:

```bash
createuser -P -s -e dockstart
createdb -h localhost -U dockstart dockstart
createdb -h localhost -U dockstart dockstart_test
```

On Windows, use pgAdmin or the SQL shell to create the same role and
databases.

Your connection string will look like:

```text
postgresql://dockstart:YOUR_PASSWORD@localhost:5432/dockstart
```

`backend/.env.example` defaults to the Docker Compose database on port
`5433`. If you are using a locally installed PostgreSQL instead, change
`5433` to `5432` in `backend/.env` and `backend/.env.test`.

## 2. Configure and start the backend

```bash
cd backend
cp .env.example .env
# Edit .env if your user, password, or database name differs.
npm ci
npm run dev
```

The API starts at <http://localhost:8080>. It creates missing tables on
startup.

## 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

The client starts at <http://localhost:5173>. Vite proxies `/api` to
`http://localhost:8080` by default. If your API runs elsewhere, set
`VITE_API_PROXY_TARGET` before starting Vite.

## 4. Run the tests

```bash
cd backend
cp .env.test.example .env.test
# Edit .env.test if your test database differs.
npm test
```

The test suite uses `dockstart_test` and refuses to run against a database
whose name does not contain `test`.

## Notes

- This workflow requires Node.js 20 or 22.
- Docker Compose remains the source of truth for how the app is packaged.
- If you only use this workflow, you can ignore the Dockerfiles and Compose
  files, but keep them working if you contribute changes.
