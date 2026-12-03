# Notice and attribution

Dockstart is derived from an existing open-source project. The original work
and its license are acknowledged here.

## Upstream project

- **Project:** CUNYTechPrep project-starter
- **Repository:** <https://github.com/CUNYTechPrep/project-starter>
- **Snapshot used:** commit `ecb88ff` ("Add deploying to railway guide and link
  in README"), the state of the `main` branch when Dockstart was created
- **License:** MIT
- **Original copyright:** Copyright (c) 2024 Edgardo Molina

The upstream MIT license text is preserved in [LICENSE](./LICENSE). The
original copyright notice remains in place, and the Dockstart contributors'
copyright is added for the modifications below.

## What came from upstream

- The React + Vite client structure, components, pages, and demo post UI
- The Express API structure, the `MicroPost` model, and the CRUD routes
- The Sequelize model auto-loading approach in `backend/models/index.js`
- The Vite `/api` development proxy idea and the Express production static
  serving approach
- The backend ESLint/Prettier configuration

## What Dockstart changed

- Renamed `backend-api` to `backend` and `frontend-client` to `frontend`
- Added multi-stage Dockerfiles and development/production Compose stacks
- Added PostgreSQL persistence, health checks, and an initialization script
- Added a `/api/health` endpoint and separated the Express app from the
  server bootstrap for testability
- Added a `DB_SSL` / `DB_LOGGING` configuration toggle so local non-TLS
  PostgreSQL works
- Added backend API tests with Node's test runner and supertest
- Added a GitHub Actions CI pipeline with lint, tests, Docker builds, and a
  production smoke test
- Added environment examples, backup/restore/reset scripts, and documentation
- Rebranded the demo UI for Dockstart

No upstream functionality was intentionally removed; the demo post board
remains functional.
