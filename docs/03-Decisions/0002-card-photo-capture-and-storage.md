---
status: accepted
date: 2026-07-19
---

# ADR-0002: Client-side auto-crop for card photos, object storage for images

## Status

Accepted

## Context

[[01-Requirements/PRD/PRD-0002-tcg-inventory-management|PRD-0002]] (PR-12 / US-7) calls
for capturing a photo of each physical single card at intake, automatically cropped to
the card's frame, to document its actual condition. Two things need deciding: where
frame-detection/cropping happens, and where the resulting images are stored.

AI-based card *identification* (naming the card from its photo) is explicitly out of
scope for MVP (PR-13, Won't) — this decision covers frame detection/cropping only,
which is a much narrower computer-vision problem (find a rectangle, not classify an
image).

## Decision

- **Cropping happens client-side, in the browser**, at capture time — not on the
  backend. The frontend uses a lightweight in-browser card/document-frame detection
  library (e.g. an OpenCV.js-based approach such as `jscanify`, or an equivalent) to
  detect the card's edges from the camera/file input and crop before upload. If
  detection confidence is low, staff can manually adjust the crop corners or retake
  the photo rather than being blocked.
- **Images are stored in S3-compatible object storage**, not as blobs in Postgres.
  Locally this means MinIO (via `docker-compose`, follow-up work); in production, any
  S3-compatible provider. Postgres stores only photo metadata (object key, content
  type, size, dimensions, timestamps) referencing the physical `CardUnit` row — see
  [[01-Requirements/FSD/FSD-0003-inventory-stock-management|FSD-0003]].
- For MVP, the browser uploads the already-cropped image to a Go backend endpoint,
  which streams it to object storage and writes the metadata row. Direct-to-storage
  upload via presigned URLs is a possible later optimization, not required for MVP.

## Consequences

- No native CV dependency (e.g. `gocv`/CGo) is added to the Go backend — keeps
  `backend/` deployable as a static binary, consistent with [[03-Decisions/0001-go-vue-monorepo|ADR-0001]].
- Frontend bundle size grows by whatever the chosen frame-detection library costs
  (WASM-based OpenCV builds are commonly a few hundred KB–1MB+ gzipped) — acceptable
  since this is an internal back-office tool, not a public storefront.
- Crop quality depends on client device camera/lighting; the manual-adjust fallback is
  required, not optional, to avoid blocking intake on a bad shot.
- Introduces a new infrastructure dependency (object storage) beyond Postgres — adds a
  `docker-compose` service (MinIO) and backend config (`internal/storage` or similar)
  as follow-up implementation work, not yet done as of this ADR.
- Photos are optional per `CardUnit`, not mandatory — PRD-0002 asks for the
  *capability* to attach a photo, not a hard requirement on every unit.

## Related

- [[01-Requirements/PRD/PRD-0002-tcg-inventory-management|PRD-0002]]
- [[01-Requirements/FSD/FSD-0003-inventory-stock-management|FSD-0003]]
- [[03-Decisions/0001-go-vue-monorepo|ADR-0001]]
