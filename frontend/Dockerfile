# syntax=docker/dockerfile:1

# Development image for the Vite client. The production client build is
# produced inside backend/Dockerfile so one container can serve the whole app.
FROM node:20-alpine AS development
ENV NODE_ENV=development
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
