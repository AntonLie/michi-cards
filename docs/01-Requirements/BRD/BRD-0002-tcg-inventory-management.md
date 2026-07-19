---
status: draft
date: 2026-07-19
owner:
---

# BRD-0002: TCG Store Inventory Management System

## Document control

| | |
| --- | --- |
| Author | |
| Stakeholders | Store owner/admin, store staff |
| Status | Draft |
| Related PRD | [[PRD-0002-tcg-inventory-management]] |

## Business need

The TCG (Trading Card Game) store currently has no centralized system for tracking
purchasing, stock, sales, and profitability. Manual or spreadsheet-based tracking makes
stock counts unreliable, profit calculation slow and error-prone, and gives ownership no
real-time visibility into what's selling, what's not, and where margin is being made or
lost. A dedicated web-based inventory management system is needed to digitize the full
cycle: purchase → stock → sale → profit → business analysis.

## Objectives

- Digitize purchasing, stock, and sales recording so all transactions live in one
  system instead of manual records.
- Give real-time visibility into stock levels per item.
- Calculate profit/margin automatically and accurately from cost basis vs. sale price.
- Provide business analytics (best sellers, sales trends, margin by category/game) to
  support decision-making.
- Deliver a modern, fast, responsive UI that non-technical store staff can use
  day-to-day, including at the counter during customer transactions.

## Background

The store currently deals primarily in Pokémon TCG product but wants a system that
isn't hard-coded to one game, since the product catalog may expand to other TCGs
(Magic: The Gathering, Yu-Gi-Oh!, etc.) later. See [[PRD-0002-tcg-inventory-management|PRD-0002]]
for the resulting scope decisions (single-location MVP, manual pricing, cards + sealed
product both in scope).

## Scope

### In scope

- Single store location (MVP).
- Both single cards (condition/rarity/foil/language-level tracking) and sealed
  products (boxes/packs).
- Generic multi-game data model, populated first with Pokémon TCG data.
- Manual price entry by staff.
- Purchasing, stock, sales, and profit/business analytics recording.

### Out of scope (MVP)

- Multi-location/multi-branch inventory.
- Integration with external market price APIs (TCGPlayer, CardMarket, PriceCharting).
- Online storefront / e-commerce / marketplace sync.
- Customer loyalty or marketing automation features.

## Stakeholders

| Name/Role | Interest | RACI |
| --- | --- | --- |
| Store owner/admin | Business visibility, profit accuracy, decision support | Accountable |
| Store staff/cashier | Fast, low-friction daily operations (stock in, sales) | Responsible |

## Business requirements

| ID | Requirement | Priority | Rationale |
| --- | --- | --- | --- |
| BR-1 | The system must record every stock purchase transaction (from distributors and/or customer buyback) with a per-unit cost basis | Must | Cost basis is required to calculate profit later |
| BR-2 | The system must track real-time stock per item (single cards by condition/rarity/foil/language, and sealed products) at one location | Must | Accurate stock is the core value proposition |
| BR-3 | The system must record every sales transaction with sale price per item | Must | Needed for revenue and profit tracking |
| BR-4 | The system must automatically calculate profit/margin from the difference between sale price and cost basis (COGS) | Must | Manual profit calculation is currently slow and error-prone |
| BR-5 | The system must provide business analytics/reporting (best sellers, sales trends over time, margin by category/game) | Must | Owner needs data to make purchasing and pricing decisions |
| BR-6 | The system must be usable by non-technical staff via a modern, fast, responsive interface, including during in-person customer checkout | Must | Staff will use this at the counter; friction directly costs sales time |

## Assumptions & constraints

- Single store location for the MVP; multi-location is a future phase.
- Initial catalog data focuses on Pokémon TCG, but the data model must not be
  Pokémon-specific.
- Prices are entered manually by staff; no external pricing API dependency for MVP.
- Requires internet connectivity (web-based system).

## Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Multi-game generic schema becomes overly complex before real multi-game data exists | Medium | Medium | Design schema generically but validate against Pokémon data first; avoid speculative fields for unconfirmed games |
| Staff resistance to switching from manual process | Medium | Medium | Prioritize UX speed/simplicity for the sales and stock-in flows |
| Scope creep toward e-commerce/marketplace features before MVP ships | Medium | High | Explicit non-goals in [[PRD-0002-tcg-inventory-management|PRD-0002]]; phase 2+ backlog |
| Data entry errors in cost basis leading to incorrect profit figures | Medium | High | Require cost basis at time of stock-in (BR-1), not retroactively |

## Success metrics

- 100% of purchase and sales transactions recorded in-system (vs. manual/spreadsheet) post go-live.
- Profit/business reports available on demand (dashboard) instead of manual compilation.
- Average time to record a sales transaction is materially faster than the prior manual process.

## Approval

| Name | Role | Date | Signed off |
| --- | --- | --- | --- |
| | | | |

## Related

- [[01-Requirements/BRD/00-Overview|BRD Log]]
- [[PRD-0002-tcg-inventory-management]]
