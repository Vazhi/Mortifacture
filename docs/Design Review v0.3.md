---
project: mortifacture
reviewed_version: "0.3"
status: static-review
tags:
  - gamedev/review
---

# Design Review v0.3

Source: [[Mortifacture - Game Design Document v0.3]].

## Verdict

The scope cuts isolate the lifecycle hypothesis much more effectively. The three authored scenarios test the design logic behind the intended roguelite structure without implementing NG+. This remains a design, not a validated game.

## Before implementation

| Priority | Issue | Resolution criterion |
| --- | --- | --- |
| P0 | Base service and inherited operations must be mechanically different. | Specify costs, effects and actual decisions for all three properties using existing nodes. |
| P0 | Archival service may run out of useful tasks once the single artifact is understood. | Establish meaningful repeatable productive work without a new currency or artifact collection system. |
| P0 | Runic transfer could duplicate imprints or duplicate normal successor construction. | Specify a unique consuming transfer with conserved property and explicit source/target opportunity costs. |
| P0 | All three scenarios need a reachable common objective. | Legal reference schedule per fixture; no luck or debug grants. |
| P0 | Scheduling and mastery ambiguity from v0.2 persists in simpler form. | Explicit action order, atomic claims and one-time mastery at successful manual commit. |
| P1 | Thresholds may still be crafting timers. | Compare A/B/C variants; test if players choose distinct paths and meaningful retirement schedules. |
| P1 | Abundance variation may change only completion time. | Compare optimal candidate policies and observed player strategies across scenarios; tune opportunity costs. |
| P1 | Automation may consume stockpiles rather than support stable operation. | Log repeatability and long-run inventory drift separately. |

## Deferred full-game concerns

- Exact qualification threshold for failed civilizations, meaningful contribution rules, and treatment of knowledge gained in abortive runs.
- How to prove reachability for generated foundations; avoid reroll incentives and repetitive solved openings.
- Historical summary growth, bounded inheritance, recoverable legacy exhaustion and player-directed excavation.
- Voluntary succession incentives and diminishing legacy value without artificial waiting.

These are constraints on future design, not prototype features.

## Next gate

Resolve the P0 capability contracts, then execute the smallest deterministic reference model. Do not add resources or features to resolve conceptual redundancy. No tests, market validation or legal clearance have been completed.
