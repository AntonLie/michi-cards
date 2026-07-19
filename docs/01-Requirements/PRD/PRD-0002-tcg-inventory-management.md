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
| Related FSD | _pending — see [[01-Requirements/FSD/00-Overview\|FSD Log]] for planned module specs_ |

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
- POS hardware integration (receipt printer, cash drawer, barcode scanner) — open
  question, see below; not assumed in MVP scope.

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
| PR-9 | Multi-location support | Track stock across multiple store locations | Won't (MVP) |
| PR-10 | External market price integration | Pull reference prices from TCGPlayer/CardMarket/etc. | Won't (MVP) |
| PR-11 | Online storefront / marketplace sync | Public storefront or sync to marketplaces | Won't (MVP) |

## Assumptions & dependencies

- Single store location for MVP (per [[BRD-0002-tcg-inventory-management|BRD-0002]]).
- Catalog data initially populated for Pokémon TCG; schema stays generic for future games.
- Prices (cost and sale) are entered manually by staff — no external pricing API dependency.
- Web-based system, requires internet connectivity.
- Two roles assumed for MVP: Admin and Staff. Additional roles (e.g. Manager) are an
  open question, not yet confirmed.

## Open questions

- Does the MVP need POS hardware integration (receipt printer, cash drawer, barcode
  scanner), or is it purely back-office recording with a simple checkout screen?
- What condition/grading scale should single cards use (standard NM/LP/MP/HP/DMG, or a
  custom scale)?
- Should sealed products support splitting (e.g. a booster box opened into individual
  packs tracked separately in stock), or are sealed and single-card stock always
  independent SKUs?
- Single currency (IDR) assumed — confirm no multi-currency requirement.
- Is sale/cost price history needed for deeper analytics (e.g. price-over-time trends),
  or is current price sufficient for MVP?

## Release plan

- **Phase 1 (MVP):** PR-1 through PR-5 (catalog, stock, purchasing, sales, core
  analytics), single location, manual pricing. PR-6/PR-7 as stretch if time allows.
- **Phase 2:** Multi-location support, low-stock alerts/role management if not in MVP,
  external market price API integration.
- **Phase 3:** Online storefront / marketplace sync.

## Related

- [[01-Requirements/PRD/00-Overview|PRD Log]]
- [[BRD-0002-tcg-inventory-management]]
