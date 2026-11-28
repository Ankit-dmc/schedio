# prod.Dockerfile

# Stage 1 — build frontend with Vite (no secrets baked; build-time vars for public URLs only)
FROM node:24-slim AS build
WORKDIR /app

# Copy and install frontend
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci
COPY frontend ./frontend

# Only expose public build-time vars to the frontend.
# The app reads REACT_APP_BACKEND_URL first (VITE_* accepted as fallback).
# Do not pass server-only secrets here.
ARG REACT_APP_BACKEND_URL
ARG VITE_BACKEND_URL
ENV REACT_APP_BACKEND_URL=${REACT_APP_BACKEND_URL:-$VITE_BACKEND_URL}
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL:-$REACT_APP_BACKEND_URL}
RUN mkdir -p /app/backend/build
# Vite outDir (vite.config.js) writes directly to /app/backend/build.
RUN cd frontend && npm run build

# Stage 2 — backend + static assets
FROM node:24-slim
WORKDIR /app

# Install backend deps
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

# Copy backend source
COPY backend ./backend
COPY --from=build /app/backend/build ./backend/build

# Runtime secrets (provided via --env-file .env.production at container start)
ENV NODE_ENV=production
ENV url=""
ENV geminiapi=""
ENV plagarismapi=""
ENV SESSION_KEY=""
ENV JWT_SECRET=""
ENV PASSWORD=""
ENV EMAIL=""
ENV FRONTEND_URL=""


EXPOSE 3001
WORKDIR /app/backend
CMD ["node", "index.js"]
