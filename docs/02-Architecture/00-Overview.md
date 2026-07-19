# Architecture Overview

## System context

```mermaid
flowchart LR
    User((User)) --> FE[Vue 3 SPA<br/>frontend/]
    FE -->|REST / JSON| BE[Go API<br/>backend/<br/>chi router]
    BE --> DB[(PostgreSQL)]
```

## Backend (`backend/`)

- **Router:** [chi](https://github.com/go-chi/chi) — see `internal/server`.
- **Handlers:** `internal/handler` — thin HTTP layer, no business logic beyond validation.
- **Data access:** [sqlc](https://sqlc.dev)-generated queries in `internal/db`, backed by `pgx/v5`.
- **Migrations:** `db/migrations`, applied with [golang-migrate](https://github.com/golang-migrate/migrate).
- **Config:** environment variables only, loaded in `internal/config` (see `backend/.env.example`).

See [[03-Decisions/0001-go-vue-monorepo|ADR-0001]] for why this stack was chosen.

## Frontend (`frontend/`)

- Vue 3 + `<script setup>` + TypeScript, built with Vite.
- **State:** Pinia stores in `src/stores`, one per resource (e.g. `cards.ts`).
- **API access:** `src/lib/api.ts` — a thin `fetch` wrapper, no client-generation magic yet.
- **Routing:** `vue-router`, routes in `src/router`.

## Example vertical slice: cards

`backend/db/migrations` → `backend/db/queries/cards.sql` → sqlc-generated
`internal/db` → `internal/handler/cards.go` → `GET/POST/DELETE /api/v1/cards` →
`frontend/src/lib/api.ts` → `frontend/src/stores/cards.ts` → `HomeView.vue`.

Use this as the template for adding new resources end-to-end. Functional behavior is
specified in [[01-Requirements/FSD/FSD-0001-cards-reference-slice|FSD-0001]].

## TCG inventory domain (in progress)

Catalog ([[01-Requirements/FSD/FSD-0002-card-product-catalog|FSD-0002]]) and inventory/stock
with card photo capture ([[01-Requirements/FSD/FSD-0003-inventory-stock-management|FSD-0003]])
are specified; purchasing, sales, and analytics FSDs are still planned (see
[[01-Requirements/FSD/00-Overview|FSD Log]]). Card photos add an object storage
dependency not yet reflected below — see [[03-Decisions/0002-card-photo-capture-and-storage|ADR-0002]]
for the decision; wiring it into `backend/` and `docker-compose.yml` is unimplemented
follow-up work.

## Related

- [[01-Requirements/00-Overview|Requirements]]
- [[03-Decisions/00-Overview|Decisions]]
