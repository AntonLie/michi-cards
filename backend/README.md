# michicards backend

Go API server using [chi](https://github.com/go-chi/chi) for routing, [pgx](https://github.com/jackc/pgx) for
Postgres access, and [sqlc](https://sqlc.dev) for type-safe generated queries.

## Layout

- `cmd/server` — entrypoint, wires config/db/router and runs the HTTP server with graceful shutdown.
- `internal/config` — env var loading.
- `internal/database` — Postgres pool setup.
- `internal/server` — chi router, middleware, route table.
- `internal/handler` — HTTP handlers.
- `internal/db` — sqlc-generated query code (**do not edit by hand**, see below).
- `db/migrations` — SQL schema migrations (golang-migrate naming: `NNNNNN_name.up.sql` / `.down.sql`).
- `db/queries` — hand-written SQL that sqlc turns into Go code.

## Prerequisites

- Go 1.22+
- Postgres (see root `docker-compose.yml` for a local instance)
- [sqlc](https://docs.sqlc.dev/en/latest/overview/install.html) CLI, if you change anything in `db/`
- [golang-migrate](https://github.com/golang-migrate/migrate) CLI, to apply migrations

## Getting started

```sh
cp .env.example .env
go mod tidy
make migrate-up
make run
```

The server listens on `:8080` by default; `GET /healthz` checks DB connectivity.

## Regenerating query code

The code in `internal/db` mirrors what `sqlc generate` produces for the schema in `db/migrations` and
the queries in `db/queries`. After changing either, install the sqlc CLI and run:

```sh
make sqlc
```
