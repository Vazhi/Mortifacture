---
title: Mortifacture — Focused Proof of Concept
aliases:
  - Mortifacture GDD
tags:
  - gamedev/gdd
  - gamedev/prototype
  - genre/automation
  - genre/roguelite
version: "0.3"
status: accepted-direction-provisional-mechanics
project: mortifacture
platform: desktop-browser
trademark_status: preliminary-screening-only
---

# Mortifacture — Game Design Document v0.3

*Nothing has a final form.*

> [!abstract] High concept
> Design the productive lives of entities so that their acquired capabilities become the material for their successors. At civilization scale, cultivate the past to manufacture the future.

> [!important] Authority
> This document supersedes [[Mortifacture - Game Design Document v0.2]] for the prototype. The older document is preserved as design history, not an implementation backlog. Accepted design decisions are separated from proposed implementation details. No simulation, playtesting, formal trademark clearance or commercial validation has occurred.

## 1. Core hypothesis

The player manufactures the future capability of an existing producer. Its ordinary output supports that purpose.

Conventional automation treats productive capital and manufactured inventory as separate categories. Mortifacture deliberately blurs them: productive service changes the producer's recoverable properties; transforming it removes its current production but creates future capabilities.

This is a hypothesis, not a claim of unprecedented mechanics. Necromancer's Workshop overlaps with experienced-worker recycling; Factorio has recycling and quality loops. The differentiator must be strategic lifecycle routing, qualitative succession and eventually historically seeded civilization runs, not undead imagery, byproducts or recycled upgrades alone.

### Accepted design hierarchy

1. Lifecycle engineering: the central decision.
2. Qualitative, selective generational inheritance: the reward.
3. Guided artifact discovery: introduces new possibilities.
4. Mastery-based automation: executes solved paths.
5. Simplified economy: creates trade-offs, not the primary challenge.

## 2. Scope lock

| Included | Deferred or removed from PoC |
| --- | --- |
| Six functional node types | Dedicated typed storage, multi-store priorities, general material routing, overflow disposal |
| Remains, structural material, mana, three imprints | Separate bone/marrow/ash, survey currency |
| Two service roles, one hybrid affinity | Smiths, interrogation, expeditions, relic installation |
| One artifact available at start | Random loot, procedural artifacts, extended tech tree |
| Selective retirement and qualitative successors | Fixed furnace maturation timer, mandatory linear furnace chain |
| Manual experiment followed by reusable policy | General scripting, repeated mastery grind |
| Three authored scenario configurations | Actual civilization generation, succession, archaeology, NG+ |
| Headless simulation then minimal playable graph | Combat, offline catch-up, multiplayer, sophisticated graph editor |

Do not reintroduce removed systems solely to fill time or manufacture scarcity.

## 3. Player loop

```mermaid
flowchart LR
    A[Remains source] --> B[Reanimation]
    B --> C[Thermal service]
    B --> D[Archival service]
    C <--> D
    C --> E[Selective retirement]
    D --> E
    E --> F[Successor construction]
    F --> C
    F --> D
```

An entity may continue service, switch jobs or be transformed. Each productive assignment has two consequences: immediate output and a change in future recoverable capabilities. Retirement is elective, not forced by decay.

The player first experiments manually, understands a route, then automates its execution. Established paths need no repeated manual proof.

### Key choices

- Keep an experienced producer operating or sacrifice its output for a successor.
- Specialize in a base affinity or redirect the entity toward a hybrid.
- Invest a recovered property in one capability rather than another.
- Choose a lifecycle policy appropriate to current scarcity and objective.

A path must not be optimal merely because it reaches a fixed experience threshold fastest. If the same policy dominates across all scenarios, the experiment fails.

## 4. Minimal economy

### Entities and resources

- Remains: renewable intake; an intact body is a candidate for reanimation or structural recovery.
- Structural material: merged physical assembly material.
- Mana: energy and binding input.
- Thermal, archival and runic imprints: consumable qualitative properties, not generic research points.
- Reanimated entity: stable ID, assignment, two productive service counters, at most one active inherited property, predecessor references.
- Artifact: one starting investigation target, persistent clues and knowledge.

Known recipes, mastery and recovered knowledge are flags or records, not spendable resources. A producer and its retired components cannot coexist as copies. No free resource-generating recycling loops.

### Functional nodes

| Node | Job |
| --- | --- |
| Source | Supply remains and a small baseline mana allowance if required by tuning |
| Reanimation | Convert intact remains and mana into a blank producer |
| Thermal service | Productive work generating energy and thermal service |
| Archival service | Productive work investigating known artifacts/remains and accumulating archival service |
| Retirement | Recover structural material; consume entity to extract one eligible imprint |
| Successor construction | Consume material and imprint to construct a specialized successor |

Nodes primarily route entities, not each individual unit of material. Use shared resource inventories and small explicit entity queues. No separate store graph. Fixed or simply configurable node slots are sufficient; dragging is optional. Source and simple processing automation are available from the beginning.

### Capability contracts

The following concrete directions were accepted as illustrative replacements for the old furnace recipes; their exact operations, costs, rates and test fixtures are provisional.

| Affinity | Distinct capability candidate |
| --- | --- |
| Thermal | Convert ordinary remains into mana through inherited thermal ability |
| Archival | Extract knowledge without destroying its physical host |
| Runic | Transfer a cultivated property into another entity through a consuming transformation |

Ordinary thermal and archival service remain available to blank entities; inherited capabilities must provide a distinct operation, not just faster output or a second resource. Define how base service differs from the specialized operation before implementation. In particular, archival service needs a repeatable meaningful task after initial analysis, and runic transfer must not duplicate a property, bypass the active-property limit, or simply reproduce ordinary successor construction. Prefer a minimal distinction using existing entities and artifact, not extra nodes or currencies. If these candidates cannot be differentiated without new systems, revise the capabilities rather than expanding scope.

## 5. Lifecycle and inheritance

- Productive work increments only the relevant service counter. Idle time, blocked work and unassigned time give no experience.
- One entity can work at most once per cycle.
- Base affinity eligibility depends on relevant service; hybrid requires both types of service on the same entity. Order is irrelevant in this prototype.
- Retirement is exclusive: base material recovery plus at most one chosen eligible imprint. Unchosen potential is lost. Failed eligibility checks do not consume the entity.
- The exact thresholds, yield and service costs are tunable; do not treat v0.2 values as binding.
- An inherited property changes the successor's functional capabilities. It is not a universal stat upgrade.
- One active property per constructed entity. An imprint is consumed upon use; no duplication, no implicit return on retirement. Track ancestry.
- Two working histories should lead to meaningfully different possible successors, even for identical starting assets. Preserve the accepted two base affinities and one hybrid only.
- Knowledge survives consumption of its original host.
- Do not require an arbitrary machine-service timer merely to qualify for a predetermined successor recipe.

### Discovery and automation

The starting artifact describes an achievable target and clues about the missing capabilities. Deterministic experimentation reveals exact requirements. Failed attempts communicate what is missing without destroying the asset. After discovery, requirements are transparent.

One manual demonstration of the complete relevant lifecycle unlocks the reusable pathway. Basic automation remains available immediately. No repeated proof, extra research currency or RNG. Policies use fixed paths, service thresholds, explicit retirement choice, replacement guard, and destination; no scripting language. Allow pause, edit, copy and override.

A policy should keep useful workers active unless its transition conditions and replacement guard are met. A hybrid policy transfers the worker between service roles and retires only after both requirements are fulfilled. Preview what is lost, recovered, and inherited.

## 6. Three scenarios, not procedural generation

All configurations share identical mechanics, recipes and deterministic outcomes. Vary only authored initial conditions, source abundance and starting opportunities. Each must have a legal, reasonably attainable path to the same principal capability target.

| Scenario | Distinguishing constraints | Hypothesized strategy |
| --- | --- | --- |
| Balanced workshop | Moderate remains and mana | Compare specialization and hybrid paths |
| Age of scarcity | Abundant remains, scarce mana | Favor early energy independence |
| Age of knowledge | Scarce remains, abundant mana and stronger starting knowledge clues/opportunities | Preserve workers longer; emphasize archival or selective inheritance |

Numbers, starting fixtures and target costs are not finalized. Do not create extra artifact types for scenario variation. No randomized mandatory unlocks. Authored scenarios isolate strategic variation from luck.

A successful scenario difference changes preferred assignments, retirement timing or inheritance choices, not merely completion time.

## 7. Prototype acceptance

The player can manually discover each base property and hybrid, construct at least two functionally different successor paths, demonstrate the special capability of a successor and automate a validated lifecycle that completes at least two guarded retirements and replacements without intervention.

A short autonomy test demonstrates repeatability, not perpetual sustainability. Record inventory drift and idle time separately. Target 10–20 minutes for the initial playable configuration, subject to tuning.

### Comparative experiment

| Variant | Mechanic |
| --- | --- |
| A — fixed recipe | Equivalent imprints produced from materials and time without producer history |
| B — lifecycle | Service and selective retirement determine recovered property |
| C — inheritance | Service history additionally changes successor capability |

Share interface, scenario and approximately comparable costs. Compare decisions and perceived enjoyment, not simply completion rates. Collect voluntary experimentation, explanation of choices, retirement timing, policy changes, blocked time, manual actions and replay interest. Do not equate novelty of a theme with a successful mechanic.

A and B should not differ only in presentation; C should offer qualitatively different plans. If B and C fail to improve decisions or enjoyment, reconsider the design before adding content. Small exploratory playtests cannot establish market demand.

## 8. Technical contracts and tests

Implementation remains headless first, rendering second. Use deterministic integer cycles (10 seconds as a provisional pacing value), stable IDs, queued commands, atomic transactions and explicit next-cycle availability. Define a versioned scenario fixture and legal reference schedule before tuning. Persist state, queues, mastery, provenance, and scheduling state; no offline progression.

Before implementing affected mechanics, specify:

- Full initial inventory, entity slots, graph edges and source phases for each scenario.
- Exact service inputs/outputs and successor capabilities; confirm legal nonduplicative transfer.
- Total action order for manual commands, replacement reservations, reassignment, retirement and work.
- Mastery awarded once at committed successful manual retirement with output acceptance guaranteed; document the precise manual demonstration requirement.
- Atomic reservations of assets, inventory and replacement; failed operations leave state unchanged.
- Distinct mechanical versus comparison-variant behavior.

### Required deterministic test matrix

| ID | Requirement |
| --- | --- |
| T01 | Same fixture and command sequence reproduce the same state |
| T02 | One entity cannot occupy two roles or work twice in one cycle |
| T03 | Idle/blocked service does not earn experience |
| T04 | Reassignment preserves accumulated experience |
| T05 | Failed eligibility consumes nothing |
| T06 | Extraction consumes one entity and yields at most one chosen property |
| T07 | Inheritance consumes source imprint, preserves lineage, respects one-property limit |
| T08 | Different service paths create distinct functional successor capabilities |
| T09 | No duplicate assets, negative inventories or free recycling loops |
| T10 | Competing commands/policies reserve a worker at most once |
| T11 | Failed transaction rolls back all claims |
| T12 | Unknown pathway cannot self-unlock through automation |
| T13 | Manual successful pathway unlocks exactly once |
| T14 | Guarded retirement cannot breach workforce/replacement constraints |
| T15 | Hybrid policy completes both stages without manual repetition |
| T16 | Manual and automatic execution of equivalent paths yield equivalent outputs |
| T17 | Save/load preserves pending transitions, mastery and deterministic state |
| T18 | Every scenario has a legal complete reference path without debug grants |
| T19 | Two automatic successions repeat without manual intervention |
| T20 | Autonomy and resource sustainability are measured separately |
| T21 | Invalid save or command is rejected without partial mutation |
| T22 | Matched comparison variants isolate the intended mechanic |

Strategic diversity is a playtest/design gate, not something guaranteed by passing deterministic unit tests.

## 9. Long-term design — persistent-world lifecycle automation roguelite

> [!important] The world does not reset. Civilization does.
> Each run is the rise and fall of a civilization cultivated by the immortal protagonist. Its historical contribution becomes the material of later runs. Operational complexity is temporary; history is permanent.

The micro-level lifecycle scales to industry and civilization. Foundations, development, maturity, harvest and succession are stages of one continuous world history. No standard prestige currency or unrestricted percentage bonuses.

### Bounded persistence

| Layer | Behavior |
| --- | --- |
| Chronicle | Summarized significant history persists; no active simulation of archived civilizations |
| Knowledge and mastery | Previously discovered principles and validated automation paths persist |
| Policy templates | Reusable when prerequisites are available; not free infrastructure |
| Active inheritance | Limited capacity for selected capabilities and artifacts |
| Archaeological remnants | Finite, directed, recoverable material legacies; not recurring maintenance |

A predecessor's historical existence remains even after recoverable resources are exhausted. Avoid unlimited active bonuses and searchable clutter. Archived civilizations never require routine attention. Capacity limits, archive summaries and relevance filtering are future design decisions.

### Historical qualification and failure

Abortive settlements below a meaningful achievement threshold do not affect the persistent historical record or supply legacy benefits. Proposed qualification: at least one demonstrated autonomous lifecycle for limited historical preservation; a distinct technological/industrial capability supports a stronger legacy. This is achievement-based, not time served, ordinary accumulation or number of restarts.

A qualifying but unsuccessful civilization may leave real partial accomplishments and incomplete experiments. Repeating identical accomplishments does not generate unlimited permanent benefits. Distinguish persistent knowledge of valid experiments from eligibility for a civilization's recorded legacy; whether discoveries from aborted runs persist is unresolved and must not create a farming exploit.

The exact threshold, contribution valuation and anti-exploit rules remain future design work.

### Directed uncertainty and historical causality

- Player selects intended specialization and allowable inheritance before foundation.
- Past accomplishments determine much of the available legacy and recovery content.
- Contextual variation changes local constraints and secondary opportunities, not basic rules.
- A selected eligible objective always has a viable path under the offered conditions; no rare mandatory unlocks, RNG crafting, reroll-dependent progression or luck-gated targets.
- Guarantee reachability, not effortless completion. Validate scenario generation before exposing options.
- Vary the route and strategic architecture, not just the waiting time.
- Recover desired technology through cultivating and directing historical legacies, not repeated random drops.
- Carry mastery and policy templates forward; skip solved manual openings wherever prerequisites permit.
- Do not offer repeated identical runs as a substitute for new strategic decisions.

The player should cultivate their future, not reroll for it.

### Succession timing

Voluntary succession with diminishing additional legacy opportunities is the accepted direction: a civilization may operate indefinitely, but stockpiling alone adds little historical value. No forced countdown or random catastrophe in the initial full-game direction. Exact pacing and incentives remain open.

### Explicitly outside the prototype

All historical qualification, chronicle persistence across runs, procedural foundation generation, directed excavation, civilization simulation and NG+ are deferred. Only three authored test configurations are added to the focused workshop experiment.

## 10. Risks and implementation gate

- **Reskinned timer:** if history only establishes eligibility after fixed time, lifecycle gameplay may not differ from crafting.
- **Linear inheritance:** if every lineage ends at the same mandatory recipe, specialization is illusory.
- **Dominant policy:** if early retirement always wins, there is no useful lifecycle choice.
- **Capability ambiguity:** the three illustrative operations need concrete nonredundant contracts, especially archival work and runic transfer.
- **Scarcity:** if source limits mostly cause waiting, tune rather than adding resource layers.
- **Repeated runs:** if constraints only change speed, future roguelite generation will not help.
- **Complexity:** more history must not increase compulsory operational obligations.
- **Market and title:** originality, consumer demand and formal trademark clearance remain unvalidated.

Resolve these first in the headless simulation. No new features until the focused PoC establishes meaningful decisions and enjoyable automation.

See [[Development Plan]] and [[Design Review v0.3]]. The v0.2 review is retained for historical context; old recipe-specific findings and test IDs are not current requirements.
