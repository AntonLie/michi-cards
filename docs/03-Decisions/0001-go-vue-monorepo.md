---
status: accepted
date: 2026-07-19
---

# ADR-0001: Go + Vue monorepo, chi router, sqlc + PostgreSQL

## Status

Accepted

## Context

michicards started from a generic Laravel + React (Inertia) starter kit with no
project-specific code built on it yet. The project direction calls for a Go backend
and a Vue frontend instead, documented in Obsidian, with GitHub Actions CI/CD — all
in a single monorepo rather than split repos.

## Decision

- **Monorepo layout:** `backend/` (Go), `frontend/` (Vue), `docs/` (this Obsidian
  vault), `.github/workflows/` (CI/CD), all in one repo.
- **Backend framework:** [chi](https://github.com/go-chi/chi) — a thin router on top
  of `net/http`, chosen over Gin/Echo/Fiber for staying close to the standard library
  and minimizing framework-specific magic.
- **Database access:** PostgreSQL with [sqlc](https://sqlc.dev) generating type-safe
  Go from hand-written SQL, over an ORM like GORM — no reflection-based query
  building, migrations and queries stay plain SQL and reviewable as such.
- **Frontend:** Vue 3 + TypeScript + Vite, scaffolded with the official `create-vue`,
  with Pinia for state and Vue Router for routing.

## Consequences

- Backend and frontend evolve together in one PR when a feature spans both, at the
  cost of a larger single repo.
- sqlc requires the CLI to regenerate `internal/db` after any change to
  `db/migrations` or `db/queries`; generated code is committed so the repo builds
  without the CLI installed.
- chi's minimalism means auth, validation, etc. are assembled from smaller pieces
  rather than provided out of the box — expect follow-up ADRs as those are chosen.

## Related

- [[02-Architecture/00-Overview|Architecture Overview]]
