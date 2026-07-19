---
status: draft
date: 2026-07-19
owner:
---

# BRD-0001: Reference vertical slice for the michicards stack

## Document control

| | |
| --- | --- |
| Author | |
| Stakeholders | Engineering team |
| Status | Draft |
| Related PRD | [[PRD-0001-cards-reference-slice]] |

## Business need

The michicards monorepo moved to a new stack (Go backend, Vue frontend — see
[[03-Decisions/0001-go-vue-monorepo|ADR-0001]]). Without a working example, every
contributor would have to independently figure out the pattern for wiring a migration
through to a UI, leading to inconsistent implementations and slower ramp-up.

## Objectives

- Give contributors one complete, working example to copy when adding a new resource.
- Keep the example small enough to read end-to-end in a few minutes.

## Background

This BRD is intentionally about the *scaffold itself*, not a real michicards product
feature. Real product BRDs should be numbered BRD-0002 onward once product scope is
defined — see [[01-Requirements/00-Overview|Requirements Overview]].

## Scope

### In scope

- One minimal CRUD resource ("cards": front/back text) spanning migration → query →
  handler → API → frontend store → UI.

### Out of scope

- Authentication/authorization.
- Real michicards product domain modeling.

## Stakeholders

| Name/Role | Interest | RACI |
| --- | --- | --- |
| Engineering team | Consistent pattern to follow | Accountable |

## Business requirements

| ID | Requirement | Priority | Rationale |
| --- | --- | --- | --- |
| BR-1 | The codebase must contain at least one complete example resource (DB → API → UI) | Must | Reduces ramp-up time and inconsistency |

## Assumptions & constraints

- The example domain ("cards" with front/back text) is a placeholder and may be
  deleted once real product features exist.

## Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Contributors mistake the scaffold for a real product feature | Medium | Low | Label clearly as a reference slice in docs and code comments |

## Success metrics

- New resources added to the codebase follow the same shape as the cards slice.

## Approval

| Name | Role | Date | Signed off |
| --- | --- | --- | --- |
| | | | |

## Related

- [[01-Requirements/BRD/00-Overview|BRD Log]]
- [[PRD-0001-cards-reference-slice]]
- [[03-Decisions/0001-go-vue-monorepo|ADR-0001]]
