# Runbook: Local Development

## Purpose

Get the full stack (Postgres + Go API + Vue SPA) running locally.

## Steps

1. Start Postgres:
   ```sh
   docker compose up -d postgres
   ```
2. Backend:
   ```sh
   cd backend
   cp .env.example .env
   go mod tidy
   make migrate-up
   make run
   ```
3. Frontend:
   ```sh
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Verify: `GET http://localhost:8080/healthz` returns `{"status":"ok"}`, and the SPA
   at `http://localhost:5173` loads and lists cards.

## Related

- [[02-Architecture/00-Overview|Architecture]]
