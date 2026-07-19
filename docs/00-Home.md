# michicards — SDLC Vault

This is the [Obsidian](https://obsidian.md) vault for michicards' software development
lifecycle documentation: requirements, architecture, decisions, sprints, and runbooks.
Open the `docs/` folder as an Obsidian vault to get backlinks, graph view, and search.

## Map of contents

- [[01-Requirements/00-Overview|Requirements]] — what we're building and why
  ([[01-Requirements/BRD/00-Overview|BRD]] · [[01-Requirements/PRD/00-Overview|PRD]] · [[01-Requirements/FSD/00-Overview|FSD]])
- [[02-Architecture/00-Overview|Architecture]] — system design and diagrams
- [[03-Decisions/00-Overview|Decisions]] — architecture decision records (ADRs)
- [[04-Sprints/00-Overview|Sprints]] — iteration planning and retros
- [[05-Runbooks/00-Overview|Runbooks]] — operational procedures

## Repo layout

```
michi-cards/
├── backend/    # Go API (chi, pgx, sqlc)
├── frontend/   # Vue 3 SPA (Vite, Pinia, Vue Router)
├── docs/       # this vault
└── .github/    # CI/CD workflows
```

## Conventions

- Requirements flow BRD → PRD → FSD → Architecture, each numbered sequentially and
  cross-linked. Use [[templates/BRD-Template|BRD]], [[templates/PRD-Template|PRD]], and
  [[templates/FSD-Template|FSD]] templates — see [[01-Requirements/00-Overview|Requirements Overview]].
- New decisions get an ADR in `03-Decisions/`, numbered sequentially. Use
  [[templates/ADR-Template|the ADR template]].
- Each sprint gets a note in `04-Sprints/`. Use [[templates/Sprint-Template|the sprint template]].
- Operational how-tos go in `05-Runbooks/`. Use [[templates/Runbook-Template|the runbook template]].
- Link liberally with `[[wikilinks]]` — the point of the vault is the graph, not just the files.
