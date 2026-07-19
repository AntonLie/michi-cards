---
status: draft
date: 2026-07-19
owner:
---

# PRD-0001: Cards — example vertical slice

## Document control

| | |
| --- | --- |
| Author | |
| Status | Draft |
| Related BRD | [[BRD-0001-cards-reference-slice]] |
| Related FSD | [[FSD-0001-cards-reference-slice]] |

## Summary

A minimal "card" (front/back text) resource with list, create, and delete, implemented
end-to-end (Postgres → Go API → Vue SPA) as the reference pattern for future features.

## Problem / opportunity

Contributors need a concrete, working example to copy rather than inventing their own
pattern for each new resource — see [[BRD-0001-cards-reference-slice|BRD-0001]].

## Goals & success metrics

| Goal | Metric | Target |
| --- | --- | --- |
| New resources follow the established pattern | New PRs adding a resource mirror the cards slice's file layout | 100% |

## Non-goals

- This is not a real michicards product feature. The front/back card domain model is a
  placeholder, to be replaced or removed once real product requirements exist.
- No editing/update of existing cards, no pagination, no auth.

## Target users / personas

- Engineers contributing to michicards.

## User stories

| ID | As a... | I want to... | So that... | Priority |
| --- | --- | --- | --- | --- |
| US-1 | engineer | see a full CRUD example spanning migration to UI | I can scaffold new features quickly and consistently | Must |

## Features & requirements

| ID | Feature | Description | Priority |
| --- | --- | --- | --- |
| PR-1 | List cards | Show all cards, most recently created first | Must |
| PR-2 | Create card | Add a card via a front/back form | Must |
| PR-3 | Delete card | Remove a card from the list | Must |

## Assumptions & dependencies

- Real product BRD/PRD pairs will be numbered 0002 onward once product scope is defined.

## Open questions

- Should this scaffold slice be deleted once real product features land, or kept as a
  living reference?

## Release plan

Ships as part of the initial monorepo scaffold; no phased rollout.

## Related

- [[01-Requirements/PRD/00-Overview|PRD Log]]
- [[BRD-0001-cards-reference-slice]]
- [[FSD-0001-cards-reference-slice]]
