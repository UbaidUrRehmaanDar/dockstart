# Dockstart frontend

React 18 + Vite client for the Dockstart starter template.

## Development

Inside Docker Compose, the service is started from the repository root:

```bash
docker compose up frontend
```

The dev server runs inside the container on port `5173`, published to the
host as `http://localhost:5174` by default (`FRONTEND_PORT` in `.env`). It
proxies `/api` to the backend service.

To run it on the host:

```bash
npm ci
npm run dev
```

By default it proxies to <http://localhost:8080>. Set `VITE_API_PROXY_TARGET`
to change the proxy target.

## API URL

`src/api.js` resolves the browser-facing API origin from
`VITE_API_BASE_URL`. Leave it empty to call `/api` on the same origin. Set it
only when the API is on a different origin.

## Scripts

| Command           | Purpose                        |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start the Vite dev server      |
| `npm run build`   | Build production assets        |
| `npm run preview` | Preview the production build   |
| `npm run lint`    | Run ESLint                     |
| `npm run format`  | Check formatting with Prettier |

## Production

The production client build is produced inside `backend/Dockerfile` and
served by the Express container. See the root [README](../README.md).
