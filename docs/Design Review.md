---
project: mortifacture
reviewed_version: "0.2"
date: 2026-11-29
status: preimplementation-review
tags:
  - gamedev/review
---

# Design Review — GDD v0.2

Source: [[Mortifacture - Game Design Document v0.2]].

## Verdict

The accepted design is coherent enough to proceed to a headless proof of concept. The strongest differentiator is service-derived qualitative properties combined with exclusive retirement and deliberate successor construction. The automation philosophy and civilization-scale archival model are internally consistent. The design is not yet verified as playable, balanced, commercially differentiated or sustainable.

This is a static review, not a simulation or external playtest. Findings are proposals, not amendments to accepted design.

## P0 — resolve before implementing the affected system

| ID | Finding | Proposed resolution / acceptance evidence |
| --- | --- | --- |
| R01 | The starting inventory is specified (§4.4), but the exact preplaced graph, initial storage locations, initial connections, and which nodes/edges the player must create are not fully enumerated. This prevents reproducing a reference run. | Define a versioned initial-state fixture; all quantities, IDs, capacities, graph edges, source timer phases and allocation cursors explicit. |
| R02 | §4.3 describes mastery after successful receipt of retirement outputs; §11.2 sets mastery on commit before next-cycle delivery. Define whether commit or delivery is the authoritative event, including manual actions, mixed manual/automated histories, and save/load during pending output. | Recommend successful committed manual retirement with qualifying manually demonstrated service path and irrevocably reserved outputs. Specify path provenance and reject automated self-unlocking. Add tests for pending delivery and interrupted attempts. |
| R03 | Retirement/replacement precedes work, but manual unassignment, automatic hybrid reassignment, assembly, assignment and simultaneous competing actions lack an explicit total priority order. | Define action ordering and one entity reservation per cycle, and test simultaneous reassign/retire/work, multiple policies competing for a worker and deterministic ties. |
| R04 | Cycle-boundary editing and reserved shipments are specified; exact output routing and competing input allocation rules remain underspecified when multiple stores, split outputs and multi-input recipes compete. | Write a deterministic port-level allocation contract: eligible connections, priority, rotating tie cursor, all-or-nothing reservation/rollback and committed delivery. Define whether processor inputs must come from explicit stores. Test shared capacity and failed partial reservations. |

## P1 — validate in the first headless reference run

| ID | Finding | Proposed resolution / acceptance evidence |
| --- | --- | --- |
| R05 | Ash is a structural throughput constraint. One graveyard supplies 1/3 corpse per cycle; even dismantling every corpse yields only 2/3 ash per cycle before retirement recovery. One continuously operating stoker or furnace demands 1 ash/cycle. Binding replacements further reduces the ash supply. The GDD correctly acknowledges this; the complete progression path remains unverified. | Measure stock depletion and idle time across a legal 10–20 minute reference schedule. Tune source rates, thresholds or initial reserves before adding acquisition features. |
| R06 | The 20-cycle autonomy test can pass by draining stockpiles, and the four worker cycles/four runic cycles are low activity thresholds. Passing does not establish sustainable autonomous operation (already acknowledged in §9). | Keep the short completion gate; additionally log net resource drift, productive cycles, replacement demand and blocker counts over a longer headless run. Distinguish repeatability from steady-state viability. |
| R07 | Basic heat and archive thresholds are low; longer service yields no additional same-affinity imprint. If replacements are cheap, early retirement could become a universally optimal policy; if scarce, retirement could become a tax. | Compare multiple retirement schedules at matched throughput and opportunity costs. Validate reasons to retain an eligible worker, specialize or pursue hybrid service. |
| R08 | Runic technology adds survey output but does not improve mana yield. After hearth analysis, survey demand may be weak; the coproduct can block otherwise useful production. | Test whether the hybrid is valuable beyond being a mandatory milestone. Use existing expedition demand and compare echo versus runic under different stock conditions; avoid adding a second research tree. |
| R09 | Guided discovery reveals the exact hybrid recipe on successful extraction. Informative failed attempts cost nothing, which may encourage clicking until eligibility rather than reasoning. | Keep non-consuming failures; measure whether clues motivate planned service and whether the preview makes failed attempts informative. No RNG or punishment required. |
| R10 | Up to 40 nodes, finite typed stores, several routing policies and module collapse may overwhelm the 10–20 minute session. | Verify one minimal legal graph fits the cap and complete the headless path before building a polished general-purpose graph editor. Measure onboarding and graph edits in playtesting. |

## P2 — long-term design and commercial risks

- Historical sedimentation bounds active simulation only if old civilizations have no recurring operational obligations. Unlimited records and known recipes can still increase UI and choice complexity; future design needs relevance filtering and a bounded active inheritance budget.
- Civilization decline triggers, legacy selection, excavation cost and recovery limits remain deliberately unresolved. Do not implement civilization simulation or NG+ in the PoC.
- The exact commercial appeal of lifecycle engineering is untested. The GDD's small comparison playtest can identify usability and preference signals, not estimate an untapped market.
- The title is provisionally accepted, not legally cleared. No repository license has been selected.

## Additional deterministic tests proposed

- R-T01: Failed multi-input reservation rolls back all provisional claims.
- R-T02: Retirement and reassignment compete for one asset; exactly one action succeeds.
- R-T03: Pending retirement delivery survives save/load and mastery is awarded once at the documented phase.
- R-T04: Multiple lifecycle policies compete for one eligible replacement; no worker is assigned twice.
- R-T05: Initial fixture reaches every required milestone without debug grants, invalid edges or manual state mutation.
- R-T06: A stockpile-draining run may satisfy the short autonomy gate but is separately identified as non-steady-state.
- R-T07: Compare legal early/late retirement schedules with explicit resource and labor costs.

## Scope recommendation

Do not add further features. Resolve P0, implement the headless simulation and use the reference playthrough to settle provisional numerical choices. Build the visual interface only after the core loop and completion path are demonstrably functional.
