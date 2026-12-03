# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Frontend build (used by the production image)
# ---------------------------------------------------------------------------
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

# Copy only what Vite needs, not docs or lint config.
COPY frontend/index.html frontend/vite.config.js ./
COPY frontend/public ./public
COPY frontend/src ./src

# Empty means "same origin": the browser calls /api on the app's own host.
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# ---------------------------------------------------------------------------
# Backend dependencies (all dependencies, for development)
# ---------------------------------------------------------------------------
FROM node:20-alpine AS backend-deps
WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

# ---------------------------------------------------------------------------
# Development image: used by docker-compose.yml with source bind mounts
# ---------------------------------------------------------------------------
FROM node:20-alpine AS development
ENV NODE_ENV=development
WORKDIR /app/backend

COPY --from=backend-deps /app/backend/node_modules ./node_modules
COPY backend/ ./

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1

CMD ["node", "--watch", "server.js"]

# ---------------------------------------------------------------------------
# Production dependencies (runtime only)
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production-deps
WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --ignore-scripts --no-audit --no-fund

# ---------------------------------------------------------------------------
# Production image: Express serves the API and the built React client
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production
ENV NODE_ENV=production \
    PORT=8080

WORKDIR /app/backend

COPY --from=production-deps --chown=node:node /app/backend/node_modules ./node_modules

# Copy only runtime files: no tests, lint config, or lockfile.
COPY --chown=node:node backend/package.json ./
COPY --chown=node:node backend/app.js backend/server.js ./
COPY --chown=node:node backend/controllers ./controllers
COPY --chown=node:node backend/models/index.js backend/models/*.model.js ./models/

COPY --from=frontend-build --chown=node:node /app/frontend/dist /app/frontend/dist

# Run as the unprivileged user that ships with the Node.js image.
USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
