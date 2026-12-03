# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Frontend build (used by the production image)
# ---------------------------------------------------------------------------
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./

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
RUN npm ci

# ---------------------------------------------------------------------------
# Development image: used by docker-compose.yml with source bind mounts
# ---------------------------------------------------------------------------
FROM node:20-alpine AS development
ENV NODE_ENV=development
WORKDIR /app/backend

COPY --from=backend-deps /app/backend/node_modules ./node_modules
COPY backend/ ./

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1

CMD ["node", "--watch", "server.js"]

# ---------------------------------------------------------------------------
# Production dependencies (runtime only)
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production-deps
WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------------------------------------------------------------------------
# Production image: Express serves the API and the built React client
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production
ENV NODE_ENV=production \
    PORT=8080

WORKDIR /app/backend

COPY --from=production-deps --chown=node:node /app/backend/node_modules ./node_modules
COPY --chown=node:node backend/ ./
COPY --from=frontend-build --chown=node:node /app/frontend/dist /app/frontend/dist

# Run as the unprivileged user that ships with the Node.js image.
USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
