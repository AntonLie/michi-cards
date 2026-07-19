---
status: draft
date: 2026-07-19
owner:
---

# FSD-0001: Cards — functional spec

## Document control

| | |
| --- | --- |
| Author | |
| Status | Draft |
| Related PRD | [[PRD-0001-cards-reference-slice]] |

## Purpose

Specifies the behavior of the example "cards" resource described in
[[PRD-0001-cards-reference-slice|PRD-0001]], as actually implemented in
`backend/internal/handler/cards.go` and `frontend/src/stores/cards.ts`.

## Scope

### In scope

- List, create, and delete cards via REST API and the SPA UI.

### Out of scope

- Update/edit of existing cards.
- Pagination, search, authentication.

## Functional requirements

### FR-1: List cards

- **Description:** Return all cards, most recently created first.
- **Trigger / inputs:** `GET /api/v1/cards/`; SPA calls this on `HomeView` mount.
- **Processing / business rules:** Query all rows from `cards`, ordered by `created_at DESC`.
- **Outputs / results:** JSON array of `{id, front, back, created_at, updated_at}`.
- **Acceptance criteria:**
  - [ ] Empty result shows "No cards yet. Add one above." in the UI.
  - [ ] While the request is in flight, the UI shows "Loading cards…".
  - [ ] A failed request surfaces the API's error message in the UI.

### FR-2: Create card

- **Description:** Add a new card.
- **Trigger / inputs:** `POST /api/v1/cards/` with JSON body `{front, back}`; SPA form
  submit with both fields filled.
- **Processing / business rules:** `front` and `back` are required and must be
  non-empty after trimming; otherwise reject.
- **Outputs / results:** `201 Created` with the new `Card`; SPA prepends it to the list
  and clears the form.
- **Acceptance criteria:**
  - [ ] Empty `front` or `back` returns `400` with `{"error": "front and back are required"}`.
  - [ ] Malformed JSON body returns `400` with `{"error": "invalid request body"}`.
  - [ ] Successful create returns the persisted row including generated `id` and timestamps.

### FR-3: Delete card

- **Description:** Remove a card.
- **Trigger / inputs:** `DELETE /api/v1/cards/{id}`; SPA "Delete" button per row.
- **Processing / business rules:** `id` must parse as an integer.
- **Outputs / results:** `204 No Content`; SPA removes the card from the local list.
- **Acceptance criteria:**
  - [ ] Non-numeric `id` returns `400` with `{"error": "invalid card id"}`.
  - [ ] Deleting a non-existent `id` still returns `204` (delete is idempotent).

## User flow

```mermaid
flowchart TD
    A[User fills front/back form] --> B[Submit]
    B --> C{Both fields non-empty?}
    C -- No --> A
    C -- Yes --> D[POST /api/v1/cards/]
    D --> E{2xx?}
    E -- Yes --> F[Prepend card to list, clear form]
    E -- No --> G[Show error message]
```

## Data requirements

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| Card | id | bigserial | primary key |
| Card | front | text | required, not null |
| Card | back | text | required, not null |
| Card | created_at | timestamptz | default `now()` |
| Card | updated_at | timestamptz | default `now()` |

## Interface / API spec

| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| GET | `/api/v1/cards/` | — | `200` `Card[]` |
| POST | `/api/v1/cards/` | `{front, back}` | `201` `Card` \| `400` |
| DELETE | `/api/v1/cards/{id}` | — | `204` \| `400` |
| GET | `/healthz` | — | `200 {"status":"ok"}` \| `503` |

## Non-functional requirements

| ID | Requirement | Notes |
| --- | --- | --- |
| NFR-1 | None specified | Scaffold example; real NFRs apply once this pattern is reused for product features |

## Error handling & edge cases

| Case | Expected behavior |
| --- | --- |
| Database unavailable | Handlers return `500` with `{"error": "..."}`; `/healthz` returns `503` |
| Malformed request body on create | `400 invalid request body` |
| Missing front/back on create | `400 front and back are required` |
| Non-numeric id on delete | `400 invalid card id` |

## Traceability

| FSD item | PRD item | BRD item |
| --- | --- | --- |
| FR-1 | PR-1 | BR-1 |
| FR-2 | PR-2 | BR-1 |
| FR-3 | PR-3 | BR-1 |

## Related

- [[01-Requirements/FSD/00-Overview|FSD Log]]
- [[PRD-0001-cards-reference-slice]]
- [[02-Architecture/00-Overview|Architecture]]
