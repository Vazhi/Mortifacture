---
project: mortifacture
reviewed_version: "0.4"
status: static-review
tags:
  - gamedev/review
---

# Design Review v0.5

Canonical specification: [[Mortifacture - Game Design Document v0.5]].

## Accepted resolutions

- Archival service replaced with animation: productive workers manufacture their own successors. Artifact discovery remains separate.
- Runic capability is reincarnation: an old physical form is consumed; selected experience and lineage survive, but ordinary retirement materials and imprints are forfeited.
- Run diversity comes from inherited starting capabilities, structural constraints and selected objectives. No procedural randomization in the PoC.

The earlier archival-service and generic runic-transfer proposals are superseded, not backlog features. Five functional nodes are proposed after merging animation with reanimation.

## Resolved clarification

The player is always an animator. A missing animated workforce cannot itself prevent manual animation. Verify this invariant in the engine; resource softlocks remain a separate concern.

## Narrative and progression clarification

The lich awakens after the original civilization collapses in a biologically dead world. Baseline raw deposits remain accessible; supply rates and processed inputs can still constrain production. The permanent protagonist provides manual animation. The campaign goal is the restoration of life and the rise of a living civilization; NG+ is a later collapse in the same world. Successful player-selected civilization objectives unlock contextual system access, not a fixed checklist of types or permanent numerical bonuses. These changes do not expand the PoC.

## Remaining implementation contracts

| Priority | Risk | Required evidence |
| --- | --- | --- |
| P0 | Resource availability can still prevent manual animation even though the protagonist is permanently available. | Verify normal-cost manual animation with zero workers and reachable inputs/capacity in each fixture. No special recovery system or free grants. |
| P0 | Ordinary thermal work versus inherited thermal ability is still undefined. | Distinct useful capabilities using existing resources; no additional currencies. |
| P0 | Reincarnation may be an experience duplication exploit, a shortcut, or universally dominant. | Atomic one-form-to-one-form transformation; defined source, target, catalyst, cost, retained history and inherited property; zero simultaneous retirement outputs. |
| P0 | Binding may permit free or explosive workforce/material creation. | Conservation tests and bounded capacity; economically useful ordinary retirement. |
| P0 | Authored starts may be infeasible or one inheritance may preclude a common target. | Legal reference schedule in each fixture, explicit mastery state, and no compulsory repeated discovery. |
| P0 | Scheduling and mastery contract remain implementation details. | Deterministic ordering, atomic reservations, explicit failure states and single mastery award. |
| P1 | Scenario constraints may merely increase waiting. | Compare retirement, service and reincarnation policies across scenarios; measure decisions and idle time, not just completion time. |
| P1 | Experience thresholds may still be crafting timers. | Matched fixed-recipe/lifecycle/inheritance comparison and actual player observation. |
| P1 | Automation may run on stockpiles. | Distinguish repeatable autonomy from steady-state viability. |

## Deferred

Civilization simulation, precise historical qualification thresholds, legacy objective generation, systemic unlock interactions, restoration of life, campaign ending, procedural variation, archaeology and NG+ remain outside the prototype. The exact thermal specialization contract remains open; direct remains-to-mana conversion is the leading candidate, not an explicitly confirmed decision. Preserve the accepted historical significance, bounded persistence, directed discovery and no-reroll principles.

## Recommendation

Proceed to minimal executable contracts and headless tests rather than expanding the design. If a capability is redundant or cannot be made useful without extra systems, simplify or cut it and document the result. No test, balance result, originality claim or market viability has been verified by this static review.
