# Requirements Overview

Tracks what michicards needs to do, for whom, and why — from business rationale down to
functional detail. Implementation detail belongs in [[02-Architecture/00-Overview|Architecture]].

## Document hierarchy

```mermaid
flowchart LR
    BRD[BRD<br/>business need] --> PRD[PRD<br/>product scope] --> FSD[FSD<br/>functional detail] --> ARCH[Architecture]
```

| Doc | Answers | Audience | Log | Template |
| --- | --- | --- | --- | --- |
| BRD | Why are we doing this? | Business stakeholders | [[BRD/00-Overview\|BRD Log]] | [[templates/BRD-Template\|BRD template]] |
| PRD | What are we building? | Product + engineering | [[PRD/00-Overview\|PRD Log]] | [[templates/PRD-Template\|PRD template]] |
| FSD | How should it behave? | Engineering | [[FSD/00-Overview\|FSD Log]] | [[templates/FSD-Template\|FSD template]] |

Each set is numbered independently (BRD-0001, PRD-0001, FSD-0001, ...) and cross-links
to its counterparts via the "Related" section of each doc.

- **`0001`** in each log documents the example "cards" vertical slice already
  implemented in the codebase — a reference for the format, not a real product feature.
- **`0002`** is the actual product: [[BRD/BRD-0002-tcg-inventory-management|BRD-0002]] /
  [[PRD/PRD-0002-tcg-inventory-management|PRD-0002]] define the TCG Store Inventory
  Management System. Its FSDs (one per module — catalog, stock, purchasing, sales,
  analytics) are tracked as planned in [[FSD/00-Overview|the FSD log]] pending further
  requirements detail per module.

## Out of scope

- Implementation-level decisions — see [[03-Decisions/00-Overview|Decisions]] (ADRs).

## Related

- [[02-Architecture/00-Overview|Architecture]]
- [[03-Decisions/00-Overview|Decisions]]
