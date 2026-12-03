# Contributing to Dockstart

Dockstart is an educational, open-source starter template. Contributions that
keep it simple, reliable, and easy to understand are welcome.

## Before you start

- Read the [README](./README.md) and [architecture notes](./docs/architecture.md).
- For security issues, do not open a public issue with exploit details.
  Contact the maintainers privately instead.
- By contributing, you agree that your changes are licensed under the
  repository's MIT license.

## Development workflow

1. Fork the repository and create a branch:

   ```bash
   git checkout -b feature/short-description
   ```

2. Start the development stack:

   ```bash
   cp .env.example .env
   docker compose up --build
   ```

3. Make the smallest change that solves the problem. Keep the template
   understandable; avoid adding infrastructure that is not needed by the
   starter.

4. Run the checks:

   ```bash
   # Backend
   cp backend/.env.test.example backend/.env.test
   docker compose up -d db
   cd backend && npm ci && npm run lint && npm test

   # Frontend
   cd ../frontend && npm ci && npm run lint && npm run build

   # Docker and production smoke test
   docker compose -f docker-compose.prod.yml up -d --build --wait
   API_URL=http://localhost:3000 ./scripts/smoke-test.sh
   docker compose -f docker-compose.prod.yml down
   ```

5. Commit with a clear message and open a pull request describing:
   - what changed
   - why it belongs in a starter template
   - how you verified it

## Guidelines

- Keep Docker and Compose configuration working for a clean clone.
- Do not commit `.env` files, credentials, database dumps, or generated
  artifacts.
- Do not claim a change works unless you ran it.
- Add or update documentation when you change setup steps, environment
  variables, ports, or commands.
- Prefer built-in Node.js and Docker features over new dependencies.
- Preserve the upstream attribution in [NOTICE.md](./NOTICE.md) and
  [LICENSE](./LICENSE).

## Reporting problems

Include:

- your operating system and Docker version (`docker version`)
- the commands you ran
- the relevant output from `docker compose logs`
- whether the problem happens on a clean clone with a fresh `.env`

## License

By contributing, you agree that your contributions are licensed under the MIT
License in [LICENSE](./LICENSE).
