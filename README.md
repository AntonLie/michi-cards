# michicards

Inventory management system for a Trading Card Game (TCG) store — purchasing, stock,
sales, profit, and business analytics. See
[`docs/01-Requirements/PRD/PRD-0002-tcg-inventory-management.md`](docs/01-Requirements/PRD/PRD-0002-tcg-inventory-management.md)
for product scope.

```
michi-cards/
├── backend/    # Go API — chi router, pgx, sqlc, PostgreSQL
├── frontend/   # Vue 3 SPA — Vite, TypeScript, Pinia, Vue Router
├── docs/       # Obsidian vault — SDLC documentation (requirements, architecture, ADRs, sprints, runbooks)
└── .github/    # GitHub Actions CI/CD
```

Start with [`docs/00-Home.md`](docs/00-Home.md) for the project's requirements, architecture, and decision
history — open the `docs/` folder as an Obsidian vault for the full linked/graph experience.

## Quick start

```sh
cp .env.example .env
docker compose up -d postgres

cd backend
cp .env.example .env
go mod tidy
make migrate-up
make run
```

In another terminal:

```sh
cd frontend
cp .env.example .env
npm install
npm run dev
```

Backend on `http://localhost:8080` (`GET /healthz`), frontend on `http://localhost:5173`.

See [`docs/05-Runbooks/Local-Development.md`](docs/05-Runbooks/Local-Development.md) for details, and
[`docs/03-Decisions/0001-go-vue-monorepo.md`](docs/03-Decisions/0001-go-vue-monorepo.md) for why the stack
looks like this.

## CI/CD

- [`.github/workflows/backend-ci.yml`](.github/workflows/backend-ci.yml) — vet, build, migrate, test (runs
  on changes under `backend/`).
- [`.github/workflows/frontend-ci.yml`](.github/workflows/frontend-ci.yml) — lint, type-check, build, unit
  tests (runs on changes under `frontend/`).
