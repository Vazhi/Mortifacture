---
project: mortifacture
status: planned
gdd_version: "0.2"
tags:
  - gamedev/roadmap
  - gamedev/prototype
---

# Development Plan

Canonical source: [[Mortifacture - Game Design Document v0.2]].
Review: [[Design Review]].

> [!important] Scope
> This is a documentation-first initialization. All implementation and test tasks remain open. No framework or license has been selected.

## Phase 0 — resolve simulation contracts

- [ ] Resolve review P0 findings; record explicit rules and test fixtures.
- [ ] Define typed ports, request ordering, resource/asset reservations, queued delivery, source timers, action rejection and manual mastery.
- [ ] Define a reproducible initial graph and an explicit legal reference schedule.
- [ ] Choose the smallest practical implementation stack; keep content values data-driven.

## Phase A — deterministic headless engine

- [ ] Implement pure state transition, graph, resource stores, unique asset registry and allocation.
- [ ] Implement basic sources, binding, dismantling and overflow.
- [ ] Verify GDD T01, T02, T13, T16 and T17; assert conservation and nonnegative inventory on every cycle.

## Phase B — lifecycle

- [ ] Implement assignment, productive service, reassigning, exclusive extraction, manual preview and mastery.
- [ ] Implement guarded replacement and two-stage hybrid policies.
- [ ] Verify T03–T06, T18–T20 and manual/automated lifecycle equivalence.

## Phase C — discovery and succession

- [ ] Implement repeatable artifact acquisition, optional testimony, clues and recipe visibility.
- [ ] Implement echo and runic furnace generations, lineage and retirement.
- [ ] Verify T07–T11 and T21–T22.
- [ ] Implement autonomy objective; verify T15 and T23.
- [ ] Run an end-to-end reference playthrough and record cycle count, ash budget, peak storage and manual interventions. Tune before UI polish.

## Phase D — interface and persistence

- [ ] Implement typed node graph, inspector, previews, blocker diagnostics and lifecycle policy panel.
- [ ] Implement pause, module collapse, save/export/import and local event log.
- [ ] Verify T12, T14, T24 and invalid-save rejection.
- [ ] Add the comparison variant only after the main loop works.

## Phase E — playtest

- [ ] Execute all 24 canonical GDD test cases and regression tests added during review.
- [ ] Compare lifecycle vs matched fixed-output variant with exploratory participants.
- [ ] Measure discovery comprehension, meaningful retirement choices, automation adoption, blocked time and completion.
- [ ] Update GDD with evidence. Do not add content to compensate for a weak core loop.

## Exit gate

A reproducible playable prototype with validated deterministic economy, a legal complete progression path, repeatable autonomous succession, and evidence that lifecycle engineering adds meaningful decisions. Market validation and full-game systems are separate gates.
