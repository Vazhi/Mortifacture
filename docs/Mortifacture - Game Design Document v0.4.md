---
title: Mortifacture — Focused Proof of Concept
aliases:
  - Mortifacture GDD
tags:
  - gamedev/gdd
  - gamedev/prototype
  - genre/automation
  - genre/roguelite
version: "0.4"
status: accepted-direction-provisional-mechanics
project: mortifacture
platform: desktop-browser
trademark_status: preliminary-screening-only
---

# Mortifacture — Game Design Document v0.4

*Nothing has a final form.*

> [!abstract] High concept
> Design the productive lives of entities so that their acquired capabilities become the material for their successors. At civilization scale, cultivate the past to manufacture the future.

> [!important] Authority
> This document supersedes [[Mortifacture - Game Design Document v0.3]] and earlier versions for the prototype. The older documents are preserved as design history, not an implementation backlog. Accepted design decisions are separated from proposed implementation details. No simulation, playtesting, formal trademark clearance or commercial validation has occurred.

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
| Five functional node types (merge reanimation and animation service) | Dedicated typed storage, multi-store priorities, general material routing, overflow disposal |
| Remains, structural material, mana, three imprints | Separate bone/marrow/ash, survey currency |
| Thermal and animation service, one hybrid affinity | Smiths, interrogation, expeditions, relic installation |
| One artifact available at start | Random loot, procedural artifacts, extended tech tree |
| Selective retirement, qualitative successors and reincarnation | Fixed furnace maturation timer, mandatory linear furnace chain |
| Manual experiment followed by reusable policy | General scripting, repeated mastery grind |
| Three authored scenarios with inherited starts, constraints and legacy objectives | Actual civilization generation, succession, archaeology, NG+ |
| Headless simulation then minimal playable graph | Combat, offline catch-up, multiplayer, sophisticated graph editor |

Do not reintroduce removed systems solely to fill time or manufacture scarcity.

## 3. Player loop

```mermaid
flowchart LR
    A[Remains source] --> B[Animation service]
    B --> C[Thermal service]
    C --> B
    B --> E[Retirement]
    C --> E
    E --> F[Successor construction]
    F --> B
    F --> C
    C -->|Reincarnation| F
    B -->|Reincarnation| F
```

The workforce sustains the present generation and manufactures its successors. Thermal service supplies mana; animation service spends resources to create workers. Each successful productive operation cultivates a corresponding recoverable affinity. Retirement trades present productive capacity for transferable properties; reincarnation instead preserves selected working history within one lineage.

Manual experimentation establishes a pathway; a reusable policy executes it thereafter. The graph routes entities through work, retirement, construction or reincarnation. Ordinary material flows are supporting constraints.

### Key choices

- Allocate labor between sustaining existing workers and producing replacements.
- Retain productive specialists or harvest them to distribute capabilities.
- Cultivate one affinity or both within the same worker.
- Preserve a lineage through reincarnation or sacrifice it for transferable materials.
- Choose an automated lifecycle suited to the current objective and constraints.

## 4. Minimal economy

### Entities and resources

- Remains: renewable input; usable for animation, energy conversion or structural recovery.
- Structural material: merged physical assembly material.
- Mana: energy and binding input.
- Thermal, binding and hybrid (runic) imprints: consumable properties, not research currency.
- Entity: unique physical-form ID, persistent lineage ID, assignment, two productive service counters, at most one active inherited property, predecessor reference.
- Artifact: one starting investigation target; clues and discoveries are persistent, not a service job.

### Functional nodes

| Node | Job |
| --- | --- |
| Source | Supply remains and any provisional baseline mana allowance |
| Thermal service | Assigned entities produce mana and acquire thermal experience |
| Animation service | Assigned entities create workers and acquire binding experience; replaces separate reanimation node |
| Retirement | Consume remains for material, or retire an entity for material and at most one eligible imprint |
| Successor construction | Construct specialists from imprints/materials or perform reincarnation |

Shared inventories and small entity queues suffice. Nodes route entities, not individual material units. No separate storage graph, general scripting or extra currencies. The immortal protagonist is always available as an animator, including at foundation and after loss of every animated worker. The player can manually animate a worker without an existing animated animator. This removes the need for a guaranteed starting animator or a special workforce-recovery mechanic. For the prototype, the protagonist is not a harvestable worker; manual animation pays the normal input costs and respects capacity. Automated animation still requires an eligible assigned worker. Starting resources, baseline income and recovery from resource shortages remain fixture and balance requirements.

### Accepted capability directions

| Affinity | Specialized capability | Purpose |
| --- | --- | --- |
| Thermal | Convert ordinary remains into mana | Sustain current production |
| Binding | Reconstruct workers from recovered structural material without an intact body | Manufacture successors |
| Runic | Reincarnate an entity while preserving selected history; optionally self-succeed in the same operation | Maintain lineage continuity |

Base thermal and animation work are available to blank entities. Exact inputs and outputs, particularly how basic thermal work differs from thermal specialization without introducing another currency, are provisional. The two base services must have recurring productive utility, not merely generate experience. No free creation of bodies, material or mana through recycling. Workforce capacity and resource costs must prevent unbounded replication from bypassing the economy.

### Reincarnation contract

| Rule | Retirement | Reincarnation |
| --- | --- | --- |
| Original physical form | Consumed | Consumed |
| Structural recovery | Yes | No |
| Transferable imprint | At most one eligible | None |
| Productive history | Not transferred as service counters | Selected experience survives |
| Identity | Ancestry reference | Continuous lineage ID |
| Replacement resources | Required for construction | Material and mana cost required |

A runic entity may enable direct transformation of an eligible target or its own succession (limited self-succession). Exactly one old physical form is consumed and one successor created. The catalyst, target and costs must be explicitly identified; no entity or property duplication. The one-active-property limit persists. Reincarnation cannot simultaneously extract the preserved history as an imprint. Ordinary retirement remains useful for distributing properties and recovering materials; reincarnation is for preserving history. Exact retained experience, property transitions, eligibility, catalyst use, costs and replacement ordering remain to be specified and tested. Do not make reincarnation universally superior or a mere convenience shortcut.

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

A policy should keep useful workers active unless its transition conditions and replacement guard are met. A hybrid cultivation policy transfers the worker between thermal and animation service and retires only after both requirements are fulfilled. A validated reincarnation policy may instead transform an eligible entity, with atomic consumption and replacement. Preview what is lost, recovered, and inherited.

## 6. Three scenarios, not procedural generation

Variation is historically determined and player-directed before it is randomized. All three authored configurations use identical mechanics. Starting capabilities, structural constraints and selected legacy objectives change the strategic problem, not the underlying rules.

| Scenario | Starting capabilities and constraints | Selected objective / hypothesis |
| --- | --- | --- |
| Expansion | Thermal inheritance; abundant remains, scarce mana | Horizontal distribution of capabilities through frequent retirement |
| Conservation | Binding inheritance; scarce remains, abundant mana | Sustain workforce with selective retirement and material recovery |
| Continuity | Runic inheritance; limited workforce capacity | Preserve valuable experience through successive forms |

These are hypotheses, not mandatory strategies. All three must permit access to all three capabilities and a common reachable comparison target. Scenario objectives measure demonstrated capabilities, not arbitrary accumulation checklists. An inherited capability can be available without the player having demonstrated its local discovery pathway; distinguish starting access and mastery explicitly in the fixture, and ensure the comparison does not force repetition of solved openings.

Show major constraints before selection. No random drops, rerolls, luck-gated targets or procedural generation. Each scenario must have a verified legal route and multiple viable approaches. Compare the same candidate policies under each scenario; if differences only alter completion time or one policy dominates, revise opportunity costs before expanding content.

Numbers, initial inventory, starting workers, knowledge/mastery, objective definitions and action costs are provisional.

## 7. Prototype acceptance

The player can manually discover each base property and hybrid, construct at least two functionally different successor paths, demonstrate thermal conversion, structural reconstruction and nonduplicative reincarnation and automate a validated lifecycle that completes at least two guarded retirements and replacements without intervention.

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
- Exact service inputs/outputs, protagonist animation action, distinct thermal specialization and reincarnation contracts; confirm conservation and legal nonduplicative transfer.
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
| T23 | Animation service earns binding experience only when a real worker is created |
| T24 | Reincarnation consumes one old form, preserves only authorized history, produces no retirement materials/imprint and creates one successor |
| T25 | Self-succession and competing reincarnation/retirement commands cannot duplicate entities or property |
| T26 | Initial inherited access/mastery respects scenario fixtures; no mandatory repeated discovery or reroll |
| T27 | In every scenario, the protagonist can manually animate without an existing worker, including after workforce loss, given sufficient inputs and capacity; both services and all capabilities remain reachable |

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

- Player selects intended specialization, allowable inheritance and a meaningful legacy objective before foundation. Inherited starting capabilities bypass solved foundational steps.
- Past accomplishments determine much of the available legacy and recovery content.
- Visible structural constraints (workforce capacity, binding cost, remains or mana supply) change relative opportunity costs. Contextual variation is secondary to historical and player-directed variation; procedural randomization is deferred unless deterministic diversity proves inadequate.
- A selected eligible objective always has a viable path under the offered conditions; no rare mandatory unlocks, RNG crafting, reroll-dependent progression or luck-gated targets.
- Guarantee reachability, not effortless completion. Validate any future generated foundation before exposing it, and offer multiple viable approaches.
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
- **Capability ambiguity:** animation supplies real replacement labor, but thermal specialization and reincarnation still need concrete nonredundant contracts and balanced costs. Prevent resource softlocks and unlimited replication; the permanent protagonist resolves the missing-animator dependency.
- **Scarcity:** if source limits mostly cause waiting, tune rather than adding resource layers.
- **Repeated runs:** if constraints only change speed, future roguelite generation will not help.
- **Complexity:** more history must not increase compulsory operational obligations.
- **Market and title:** originality, consumer demand and formal trademark clearance remain unvalidated.

Resolve these first in the headless simulation. No new features until the focused PoC establishes meaningful decisions and enjoyable automation.

See [[Development Plan]] and [[Design Review v0.4]]. The v0.2 review is retained for historical context; old recipe-specific findings and test IDs are not current requirements.
