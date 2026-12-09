# Multi-stage build for Railway deployment
FROM node:24-alpine AS base

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Development image: dependencies only. docker-compose bind-mounts src/ and
# public/ over this, so Vite's HMR picks up edits without a rebuild.
FROM base AS dev

FROM base AS builder

# Copy source code
COPY . .

# Accept build arguments for environment variables
ARG VITE_API_BASE_URL

# Set the environment for the build. Vite inlines it into the bundle at
# build time, so changing it later needs a rebuild, not a restart.
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Production fails its build rather than ship every API-backed section
# loading to crawlers when neither the API nor the previous deploy's
# /snapshot.json answers (scripts/prerender.mjs). Set here, not in CI or
# package.json, because this stage builds only what deploys: CI and a laptop
# have no API, and stay lenient. A Railway variable of the same name, 0,
# lets one deploy through while both are down.
ARG REQUIRE_SNAPSHOT=1
ENV REQUIRE_SNAPSHOT=$REQUIRE_SNAPSHOT

# Build the application
RUN npm run build

# Production stage
FROM node:24-alpine AS production

WORKDIR /app

# Install serve package
RUN npm install -g serve@14.2.6

# Copy built application
COPY --from=builder /app/dist ./dist

# Built application is ready to serve

# Expose port (Railway sets PORT env var)
EXPOSE $PORT
