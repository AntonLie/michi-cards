---
status: draft
date: 2026-07-19
owner:
---

# FSD-0003: Inventory & Stock Management

## Document control

| | |
| --- | --- |
| Author | |
| Status | Draft |
| Related PRD | [[PRD-0002-tcg-inventory-management]] (PR-2, PR-12) |

## Purpose

Specifies how physical stock is tracked: single cards as individual physical units
(`CardUnit`) with their own condition and optional photo, and sealed products as
aggregate quantity (`SealedProductStock`) — per the tracking-granularity decision in
[[PRD-0002-tcg-inventory-management|PRD-0002]]. Also specifies the card photo
capture/auto-crop feature (PR-12 / US-7), architected in [[03-Decisions/0002-card-photo-capture-and-storage|ADR-0002]].

This FSD covers stock *state* and the photo feature. The purchase/sale business
processes that create/close these records are specified separately (FSD-0004
Purchasing, FSD-0005 Sales — planned, see [[01-Requirements/FSD/00-Overview|FSD Log]]).

## Scope

### In scope

- `CardUnit` lifecycle: intake (create), view/list, mark sold.
- Card photo capture with client-side auto-crop, attached to a `CardUnit`.
- `SealedProductStock` aggregate quantity and reason-coded adjustments.
- Low-stock threshold as a data field (alert *delivery* is a later FSD, PR-6).

### Out of scope

- The purchasing transaction flow itself (vendor/buyback recording) — FSD-0004.
- The sales transaction flow itself (checkout) — FSD-0005.
- AI card auto-identification from photos (PR-13, Won't for MVP).
- Returns/reversal of a sold `CardUnit` back to stock — open question, not specified here.

## Functional requirements

### FR-1: Add a card unit to stock (intake)

- **Description:** Create one `CardUnit` per physical single card added to stock.
- **Trigger / inputs:** Staff completing intake for a single card (called from
  FSD-0004): `{card_printing_id, condition, cost_basis, acquired_via}`.
- **Processing / business rules:** `condition` must be one of `NM`, `LP`, `MP`, `HP`,
  `DMG`. `cost_basis` required (drives profit calculation in FSD-0005/PR-5). New units
  default to `status = in_stock`.
- **Outputs / results:** `CardUnit` record.
- **Acceptance criteria:**
  - [ ] A `CardUnit` cannot be created without a valid `condition` and `cost_basis`.
  - [ ] A photo is *not* required to create a `CardUnit` — see FR-2 (optional, per unit).

### FR-2: Capture & auto-crop card photo

- **Description:** Optionally attach a photo of the physical card to a `CardUnit`,
  documenting its actual condition at intake.
- **Trigger / inputs:** From the intake form (FR-1) or added later from the `CardUnit`
  detail view; camera capture or file upload.
- **Processing / business rules:** Cropping happens client-side per
  [[03-Decisions/0002-card-photo-capture-and-storage|ADR-0002]] — the frontend detects
  the card's rectangular frame and crops to it before upload. If detection confidence
  is low, staff can manually adjust the crop or retake rather than being blocked. The
  cropped image is uploaded to the backend, which stores it in object storage and
  writes a `Photo` metadata row linked to the `CardUnit`.
- **Outputs / results:** `Photo` record (`object_key, content_type, size_bytes, width,
  height, uploaded_at`) linked to the `CardUnit`.
- **Acceptance criteria:**
  - [ ] Non-image file uploads are rejected with a clear error.
  - [ ] A `CardUnit` can have at most one current photo (re-uploading replaces it —
        MVP does not keep photo history).
  - [ ] The photo is visible from the `CardUnit` detail view immediately after upload.

### FR-3: View card units for a printing

- **Description:** List all physical units of a given `CardPrinting`, so staff can see
  exactly what's in stock (condition, photo thumbnail, status) before a sale.
- **Trigger / inputs:** `GET` by `card_printing_id`.
- **Processing / business rules:** Default to `status = in_stock` only; `status=all`
  shows sold units too.
- **Outputs / results:** List of `CardUnit` with embedded photo thumbnail (if present).
- **Acceptance criteria:**
  - [ ] A `CardPrinting` with zero in-stock units returns an empty list, not an error.

### FR-4: Mark a card unit as sold

- **Description:** Transition a `CardUnit` from `in_stock` to `sold`.
- **Trigger / inputs:** Called from the sales flow (FSD-0005) when a line item
  references this unit.
- **Processing / business rules:** Only `in_stock` units can be sold; a `sold` unit is
  read-only (condition/photo can no longer be edited).
- **Outputs / results:** `CardUnit.status = sold`.
- **Acceptance criteria:**
  - [ ] Attempting to sell an already-`sold` unit is rejected (`409`).

### FR-5: Adjust sealed product stock

- **Description:** Increase or decrease `SealedProductStock.quantity_on_hand`.
- **Trigger / inputs:** `{sealed_product_id, delta, reason}`; increases typically come
  from purchasing (FSD-0004), decreases from sales (FSD-0005) or manual correction.
- **Processing / business rules:** A `reason` code is required for any adjustment not
  tied to a sale/purchase transaction id (e.g. `damaged`, `shrinkage`, `correction`),
  so stock changes stay auditable. `quantity_on_hand` cannot go negative.
- **Outputs / results:** Updated `SealedProductStock`, plus a `StockAdjustment` audit row.
- **Acceptance criteria:**
  - [ ] An adjustment that would take `quantity_on_hand` below zero is rejected.
  - [ ] Every adjustment is recorded in `StockAdjustment` (append-only).

### FR-6: Low-stock threshold

- **Description:** Store a configurable low-stock threshold per `SealedProductStock`
  (and, optionally, per `CardPrinting` in-stock unit count).
- **Trigger / inputs:** Admin sets `low_stock_threshold` on a `SealedProductStock`.
- **Processing / business rules:** This FSD only specifies the field; alert
  *notification* delivery is specified in a later FSD under PR-6 (Should).
- **Outputs / results:** `low_stock_threshold` stored; whether current quantity is at/below
  it is computable (`quantity_on_hand <= low_stock_threshold`).
- **Acceptance criteria:**
  - [ ] Threshold defaults to `0` (i.e. no alert) if not set.

## User flow — card intake with photo

```mermaid
flowchart TD
    A[Staff selects CardPrinting] --> B[Enter condition + cost basis]
    B --> C{Attach photo?}
    C -- Skip --> G[Save CardUnit]
    C -- Yes --> D[Open camera / pick file]
    D --> E[Client detects card frame, auto-crops]
    E --> F{Crop looks right?}
    F -- No --> D
    F -- Yes --> H[Upload cropped photo]
    H --> G[Save CardUnit]
```

## Data requirements

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| CardUnit | id, card_printing_id, condition, cost_basis, status, acquired_via, photo_id (nullable), created_at, updated_at | — | one row per physical single card |
| Photo | id, card_unit_id, object_key, content_type, size_bytes, width, height, uploaded_at | — | metadata only; bytes live in object storage per [[03-Decisions/0002-card-photo-capture-and-storage\|ADR-0002]] |
| SealedProductStock | id, sealed_product_id, quantity_on_hand, low_stock_threshold, updated_at | — | aggregate, no per-unit photo |
| StockAdjustment | id, sealed_product_id, delta, reason, reference_id (nullable), created_at | — | append-only audit trail |

## Interface / API spec

| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| POST | `/api/v1/card-units` | `{card_printing_id, condition, cost_basis, acquired_via}` | `201 CardUnit` |
| GET | `/api/v1/card-printings/{id}/units` | `?status=in_stock\|all` | `200 CardUnit[]` |
| GET | `/api/v1/card-units/{id}` | — | `200 CardUnit` (with photo) |
| POST | `/api/v1/card-units/{id}/photo` | multipart image | `201 Photo` |
| POST | `/api/v1/card-units/{id}/sell` | `{sale_id}` | `200 CardUnit` |
| GET/PATCH | `/api/v1/sealed-products/{id}/stock` | — / `{low_stock_threshold}` | `200 SealedProductStock` |
| POST | `/api/v1/sealed-products/{id}/stock/adjustments` | `{delta, reason, reference_id}` | `201 StockAdjustment` |

## Non-functional requirements

| ID | Requirement | Notes |
| --- | --- | --- |
| NFR-1 | Photo capture adds at most a few seconds to intake | Intake is not the time-critical path (unlike checkout, see [[PRD-0002-tcg-inventory-management\|PRD-0002]] goals) |
| NFR-2 | Uploaded photos are reasonably sized | Client should downscale before upload (e.g. cap longest edge ~1600px) to keep storage/bandwidth sane |

## Error handling & edge cases

| Case | Expected behavior |
| --- | --- |
| Frame detection fails / low confidence | Manual crop-corner adjustment or retake; never a hard block |
| Non-image upload | `400`, clear error |
| Selling an already-sold `CardUnit` | `409` |
| Stock adjustment would go negative | `400`, rejected |
| Object storage unavailable during photo upload | `CardUnit` is still saved (FR-1); photo upload can be retried independently (photo is optional, per FR-1 acceptance) |

## Assumptions & dependencies

- Depends on [[FSD-0002-card-product-catalog|FSD-0002]] for `CardPrinting`/`SealedProduct`.
- Depends on [[03-Decisions/0002-card-photo-capture-and-storage|ADR-0002]] for where
  cropping happens and how images are stored.
- Object storage (MinIO locally / S3-compatible in prod) is not yet wired up in
  `backend/` or `docker-compose.yml` — implementation follow-up, not yet done.
- No photo history — replacing a `CardUnit`'s photo discards the previous one. If an
  audit trail of photo changes is needed later, that's a schema addition, not covered here.

## Traceability

| FSD item | PRD item | BRD item |
| --- | --- | --- |
| FR-1, FR-3, FR-4 | PR-2 / US-2 | BR-1, BR-2 |
| FR-2 | PR-12 / US-7 | BR-2, BR-6 |
| FR-5, FR-6 | PR-2, PR-6 / US-5 | BR-2 |

## Related

- [[01-Requirements/FSD/00-Overview|FSD Log]]
- [[PRD-0002-tcg-inventory-management]]
- [[FSD-0002-card-product-catalog]]
- [[03-Decisions/0002-card-photo-capture-and-storage|ADR-0002]]
