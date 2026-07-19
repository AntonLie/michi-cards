---
status: draft
date: 2026-07-19
owner:
---

# FSD-0002: Card & Product Catalog

## Document control

| | |
| --- | --- |
| Author | |
| Status | Draft |
| Related PRD | [[PRD-0002-tcg-inventory-management]] (PR-1) |

## Purpose

Specifies the master/reference data — games, sets, cards, card printings, and sealed
products — that everything else (stock, purchasing, sales) references. This is
"what exists to be tracked," independent of any physical stock or pricing.

## Scope

### In scope

- Game, Set, Card, CardPrinting, and SealedProduct entities and their management
  (create/list; edit/archive deferred, see open items).
- Catalog search/lookup, used by intake and checkout flows in other FSDs.

### Out of scope

- Physical stock/quantity — see [[FSD-0003-inventory-stock-management|FSD-0003]].
- Pricing (cost/sale) — captured on purchase/sale transactions, not on catalog entries.
- External market price API sync — phase 2 (PR-10).

## Why "printing", not just "card"

A single card concept (e.g. "Pikachu") can exist as multiple distinct printings: from
different sets, with different rarities, foil/holo variants, and languages — each with
its own reference image and its own price. Modeling only "Card" would conflate these.
`CardPrinting` is the actual catalog-level SKU that stock and pricing attach to;
`Card` groups its printings under one name for browsing/search.

## Functional requirements

### FR-1: Manage games

- **Description:** Admin can list and create games (e.g. Pokémon, Magic: The Gathering).
- **Trigger / inputs:** Admin catalog UI; `{name, code}`.
- **Processing / business rules:** `code` is unique (e.g. `pokemon`, `mtg`). MVP data
  is seeded with Pokémon; the schema is not Pokémon-specific.
- **Outputs / results:** `Game` record.
- **Acceptance criteria:**
  - [ ] Duplicate `code` is rejected with a clear error.

### FR-2: Manage sets

- **Description:** Admin can list and create card sets/expansions under a game.
- **Trigger / inputs:** `{game_id, name, code, released_at}`.
- **Processing / business rules:** `(game_id, code)` unique.
- **Outputs / results:** `Set` record.
- **Acceptance criteria:**
  - [ ] Creating a set with a non-existent `game_id` returns `400`.

### FR-3: Manage cards & printings

- **Description:** Admin can create a `Card` (abstract name) and one or more
  `CardPrinting`s under it (specific set, number, rarity, variant, language, image).
- **Trigger / inputs:** `Card {game_id, name}`; `CardPrinting {card_id, set_id,
  number_in_set, rarity, variant, language, image_url}`.
- **Processing / business rules:** `variant` is a small open set (e.g. `normal`,
  `holo`, `reverse_holo`) — not user-free-text, to keep printings comparable/reportable.
  `(set_id, number_in_set, variant, language)` unique per printing.
- **Outputs / results:** `Card` and `CardPrinting` records.
- **Acceptance criteria:**
  - [ ] Creating a duplicate printing (same set, number, variant, language) is rejected.
  - [ ] `CardPrinting` cannot reference a `card_id`/`set_id` from a different `game_id`.

### FR-4: Manage sealed products

- **Description:** Admin can create sealed product entries (booster box, booster pack,
  elite trainer box, etc.).
- **Trigger / inputs:** `{game_id, set_id (nullable), name, type, barcode (nullable),
  image_url}`.
- **Processing / business rules:** `type` is a small open set (`booster_box`,
  `booster_pack`, `elite_trainer_box`, `other`).
- **Outputs / results:** `SealedProduct` record.
- **Acceptance criteria:**
  - [ ] `barcode`, if present, is unique.

### FR-5: Search/lookup catalog

- **Description:** Free-text search across card names, printings, and sealed products,
  used by intake (FSD-0003/0004) and checkout (FSD-0005).
- **Trigger / inputs:** Query string, optionally scoped by `game_id`.
- **Processing / business rules:** Matches on card name, set name/code, and sealed
  product name.
- **Outputs / results:** Ranked list of `CardPrinting`/`SealedProduct` results.
- **Acceptance criteria:**
  - [ ] Search returns results fast enough to feel instant during checkout (target:
        server response well under a second at MVP data volumes).

## Data requirements

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| Game | id, name, code | — | `code` unique |
| Set | id, game_id, name, code, released_at | — | `(game_id, code)` unique |
| Card | id, game_id, name | — | abstract card, groups printings |
| CardPrinting | id, card_id, set_id, number_in_set, rarity, variant, language, image_url | — | catalog-level SKU; `(set_id, number_in_set, variant, language)` unique |
| SealedProduct | id, game_id, set_id (nullable), name, type, barcode (nullable), image_url | — | `barcode` unique if present |

## Interface / API spec

| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| GET/POST | `/api/v1/games` | — / `{name, code}` | `200 Game[]` / `201 Game` |
| GET/POST | `/api/v1/sets` | — / `{game_id, name, code, released_at}` | `200 Set[]` / `201 Set` |
| GET/POST | `/api/v1/cards` | — / `{game_id, name}` | `200 Card[]` / `201 Card` |
| GET/POST | `/api/v1/card-printings` | — / `{card_id, set_id, number_in_set, rarity, variant, language, image_url}` | `200 CardPrinting[]` / `201 CardPrinting` |
| GET/POST | `/api/v1/sealed-products` | — / `{game_id, set_id, name, type, barcode, image_url}` | `200 SealedProduct[]` / `201 SealedProduct` |
| GET | `/api/v1/catalog/search?q=` | — | `200 {cardPrintings: [...], sealedProducts: [...]}` |

## Non-functional requirements

| ID | Requirement | Notes |
| --- | --- | --- |
| NFR-1 | Catalog search feels instant during checkout | Target: comfortably sub-second server response at MVP data volumes (a few thousand printings) |

## Error handling & edge cases

| Case | Expected behavior |
| --- | --- |
| Duplicate `(set, number, variant, language)` printing | `400` |
| `CardPrinting`/`SealedProduct` referencing mismatched `game_id` across related entities | `400` |
| Search with empty query | Returns empty result set, not an error |

## Assumptions & dependencies

- No edit/archive workflow specified yet for catalog entries — MVP is create + list;
  correcting mistakes may require direct DB access until a later pass adds admin edit.
- Reference `image_url` on `CardPrinting`/`SealedProduct` is a catalog illustration
  (e.g. from a public card database), distinct from the physical condition photos on
  individual stock units (see [[FSD-0003-inventory-stock-management|FSD-0003]]).

## Traceability

| FSD item | PRD item | BRD item |
| --- | --- | --- |
| FR-1–FR-4 | PR-1 / US-1 | BR-2 |
| FR-5 | PR-1, PR-8 | BR-2 |

## Related

- [[01-Requirements/FSD/00-Overview|FSD Log]]
- [[PRD-0002-tcg-inventory-management]]
- [[FSD-0003-inventory-stock-management]]
- [[02-Architecture/00-Overview|Architecture]]
