---
status: draft
date: 2026-07-19
owner:
---

# PRD-0002: TCG Store Inventory Management System

## Document control

| | |
| --- | --- |
| Author | |
| Status | Draft |
| Related BRD | [[BRD-0002-tcg-inventory-management]] |
| Related FSD | [[FSD-0002-card-product-catalog]], [[FSD-0003-inventory-stock-management]] (more — see [[01-Requirements/FSD/00-Overview\|FSD Log]]) |

## Summary

A web-based inventory management system for a Trading Card Game (TCG) store, covering
the full cycle: card/product catalog → purchasing → stock → sales → profit and business
analytics. MVP targets a single store location, both single cards and sealed products,
a data model generic across TCGs but populated first with Pokémon TCG data, and manual
price entry. Built for speed and ease of use so staff can operate it at the sales
counter without friction.

## Problem / opportunity

See [[BRD-0002-tcg-inventory-management|BRD-0002]]: manual/spreadsheet tracking gives
unreliable stock counts, slow and error-prone profit calculation, and no real-time
business visibility.

## Goals & success metrics

| Goal | Metric | Target |
| --- | --- | --- |
| Digitize purchasing/stock/sales recording | % of transactions recorded in-system | 100% post go-live |
| Real-time profit visibility | Time to produce a profit/margin report | Instant (dashboard), vs. hours/days manually |
| Fast counter operations | Average time to record one sales transaction | Materially faster than manual process |

## Non-goals (MVP)

- Multi-location/multi-branch inventory — candidate for a phase 2 BRD/PRD.
- External market price API integration (TCGPlayer/CardMarket/PriceCharting) — phase 2.
- Online storefront / e-commerce / marketplace sync — phase 2/3.
- Customer loyalty programs or marketing automation.
- POS hardware integration (receipt printer, cash drawer, barcode scanner) — not
  assumed in MVP scope; software-only checkout screen.
- AI-based card auto-identification from photos (PR-13) — MVP does auto-*crop* only
  (detects the card frame and crops to it); identifying *which* card it is from the
  image is a later phase. Staff still select the card from the catalog manually.
- Sealed products splitting into individual packs — sealed and single-card stock are
  always independent SKUs in MVP; a booster box is not "opened" into tracked packs.

## Target users / personas

- **Store owner/admin** — manages the catalog, views profit and business analytics,
  manages staff access. Cares about business visibility and data accuracy.
- **Store staff/cashier** — records stock-in (purchases) and sales day-to-day. Cares
  about speed and simplicity; may have limited access to cost/profit data.

## User stories

| ID | As a... | I want to... | So that... | Priority |
| --- | --- | --- | --- | --- |
| US-1 | admin | add cards/products to the catalog (game, set, name, rarity, condition, foil, language) | they can be tracked in stock | Must |
| US-2 | staff | record a stock purchase (from a distributor or customer buyback) with cost basis | stock and cost data stay accurate | Must |
| US-3 | staff | quickly record a sale (find item, enter quantity and sale price) | stock decrements and profit is captured automatically | Must |
| US-4 | admin | view a profit and business analytics dashboard (best sellers, sales trends, margin) | I can make purchasing and pricing decisions | Must |
| US-5 | admin | get alerted when stock runs low on an item | I can restock before selling out | Should |
| US-6 | admin | control what staff accounts can see and do (e.g. hide cost/profit data) | sensitive financial data stays restricted | Should |
| US-7 | staff | take/upload a photo of a physical single card, auto-cropped to the card frame, when adding it to stock | the system has accurate visual documentation of that specific card's current condition | Must |

## Features & requirements

| ID | Feature | Description | Priority |
| --- | --- | --- | --- |
| PR-1 | Card & product catalog | Master data for single cards and sealed products; generic multi-game schema, Pokémon data first | Must |
| PR-2 | Inventory & stock management | Real-time stock levels per SKU (card+condition+foil+language, or sealed product), stock adjustments | Must |
| PR-3 | Purchasing | Record incoming stock (distributor purchase and/or customer buyback) with per-unit cost basis | Must |
| PR-4 | Sales | Record sales transactions, itemized, decrementing stock and capturing sale price | Must |
| PR-5 | Profit & business analytics | Dashboards/reports: profit per item/category, best sellers, sales trends over time | Must |
| PR-6 | Low-stock alerts | Notify admin when an item's stock falls below a threshold | Should |
| PR-7 | User & role management | Admin vs. staff roles, with restricted access to cost/profit data for staff | Should |
| PR-8 | Barcode/SKU lookup | Fast item lookup at checkout via barcode or SKU search | Could |
| PR-12 | Card photo capture with auto-crop | Capture/upload a photo of a physical single card; client auto-detects the card frame and crops to it before upload | Must |
| PR-9 | Multi-location support | Track stock across multiple store locations | Won't (MVP) |
| PR-10 | External market price integration | Pull reference prices from TCGPlayer/CardMarket/etc. | Won't (MVP) |
| PR-11 | Online storefront / marketplace sync | Public storefront or sync to marketplaces | Won't (MVP) |
| PR-13 | AI card auto-identification | Identify card name/set/rarity automatically from a photo | Won't (MVP) |

## Assumptions & dependencies

- Single store location for MVP (per [[BRD-0002-tcg-inventory-management|BRD-0002]]).
- Catalog data initially populated for Pokémon TCG; schema stays generic for future games.
- Prices (cost and sale) are entered manually by staff — no external pricing API dependency.
- Web-based system, requires internet connectivity.
- Two roles assumed for MVP: Admin and Staff. Additional roles (e.g. Manager) are an
  open question, not yet confirmed.
- **Tracking granularity:** single cards are tracked as individual physical units (one
  row per physical card — own photo, condition, cost basis, in-stock/sold status).
  Sealed products are tracked as aggregate stock counts per product (no per-unit photo).
- **Condition scale:** single cards use the standard TCG grading scale — Near Mint (NM),
  Lightly Played (LP), Moderately Played (MP), Heavily Played (HP), Damaged (DMG).
- **Price history:** no dedicated price-history table for MVP — purchase and sale
  transaction records inherently capture price-at-a-point-in-time, which is sufficient
  for trend analytics (PR-5).
- Single currency (IDR) assumed.

## Open questions

- Additional roles beyond Admin/Staff (e.g. Manager) — not yet confirmed, default is
  two roles for MVP.

## Release plan

- **Phase 1 (MVP):** PR-1 through PR-5 (catalog, stock, purchasing, sales, core
  analytics) and PR-12 (card photo capture with auto-crop), single location, manual
  pricing. PR-6/PR-7 as stretch if time allows.
- **Phase 2:** Multi-location support, low-stock alerts/role management if not in MVP,
  external market price API integration.
- **Phase 3:** Online storefront / marketplace sync.

## Related

- [[01-Requirements/PRD/00-Overview|PRD Log]]
- [[BRD-0002-tcg-inventory-management]]
