---
title: "Mortifacture — Proof of Concept"
aliases:
  - Mortifacture
  - Necromantic Lifecycle Automation
  - GDD - Mortifacture PoC
tags:
  - gamedev/gdd
  - gamedev/prototype
  - genre/incremental
  - genre/automation
  - theme/necromancy
status: design-refined
project: mortifacture
trademark_status: preliminary-screening-only
version: "0.2"
platform: desktop-browser
---

# Mortifacture — Game Design Document

> [!abstract] High concept
> Build an economy from the dead. Give recovered remains a second life, put them to work, and eventually harvest the properties they acquired through that work. Reverse-engineer the technology of dead civilizations and use the remains of your own industry to build its successors.
>
> **Nothing has a final form.**

> [!note] Document scope
> This is a design specification for a small, playable node-based incremental prototype, not a full-game production plan. All names, quantities, durations and recipes are provisional design values. No game has been implemented or playtested yet.

## Contents

- [[#1. Product definition]]
- [[#2. Design hypothesis and pillars]]
- [[#3. Player experience and core loop]]
- [[#4. Resources and entities]]
- [[#5. Node graph and logistics]]
- [[#6. Lifecycle and provenance]]
- [[#7. Reverse research]]
- [[#8. Economy and initial balance]]
- [[#9. Progression and completion]]
- [[#10. Interface and presentation]]
- [[#11. Simulation and persistence]]
- [[#12. Proof-of-concept testing]]
- [[#13. Development scope and acceptance criteria]]
- [[#14. Risks and open decisions]]
- [[#15. Long-term design — civilization succession]]

---

## 1. Product definition

| Field | Definition |
| --- | --- |
| Working title | Mortifacture (accepted working title; formal trademark clearance pending) |
| Genre | Node-based incremental automation / lifecycle engineering |
| Setting | An abandoned necromantic workshop in a persistent world of successive civilizations; the prototype covers one workshop only |
| Perspective | Abstract production graph; no controllable avatar |
| Platform | Desktop browser, mouse-first; portable to a standalone PC build later |
| Business model | Not tested; premium PC game is a possible eventual target |
| Prototype session | Target 10–20 minutes of active play plus unattended operation while open |
| End condition | Discover both base affinities and the hybrid, reconstruct the runic furnace using a predecessor, and demonstrate repeatable automated succession |
| Primary audience hypothesis | Incremental and automation players who enjoy designing systems, discovering dependencies and optimizing production |

### Elevator pitch

> You are a necromancer whose workers become the raw materials for the next generation of industry. Recover the dead, assign them to work, harvest their acquired properties, and reconstruct lost technologies. Build production cycles in which history matters as much as quantity.

### Player fantasy

- Recover value that ordinary civilizations cannot access.
- Engineer the entire existence of a resource, rather than merely manufacture an object.
- Discover technological possibilities by investigating the past.
- Build self-operating systems and leave completed systems alone.

### Non-goals

- A combat-focused necromancer RPG.
- An army-management or tower-defense game.
- A conventional factory game with fantasy resource names.
- A clicker driven mainly by repeated clicking, exponential multipliers or prestige resets.
- A full simulation of living populations, individual psychology, or world ecology.

---

## 2. Design hypothesis and pillars

### Core hypothesis

A production system in which **work changes the future material properties of the worker** creates meaningful decisions that conventional fixed-recipe automation does not emphasize.

The prototype should demonstrate that a player enjoys deciding how to create an entity, what it should do, how long it should operate, and when it should be dismantled—not merely increasing output per second.

### Mechanical hierarchy (accepted)

1. **Lifecycle engineering:** primary gameplay — decide what an entity becomes, what it does and when to transform it.
2. **Generational improvement:** reward — construct successors with inherited capabilities, not universal upgrades.
3. **Guided reverse discovery:** progression — expose new possibilities through artifacts and productive experiments.
4. **Production efficiency:** supporting economy — constrain choices without becoming the principal objective.

### Design pillars

| Pillar | Mechanical expression | Fails if... |
| --- | --- | --- |
| Reverse manufacturing | Complex inputs have mutually exclusive extraction routes and multiple useful outputs. | The optimal route is always dismantle everything. |
| Manufacture through experience | Productive work generates recoverable, role-specific traits. | Experience becomes a generic upgrade currency. |
| Industrial succession | Retired workers and machines feed their successors. | Replacement is a recurring chore or a strict linear upgrade. |
| Reverse engineering | A recovered advanced object reveals what must be reconstructed. | Research is just a progress bar with a different label. |
| Autonomy | Players first validate a lifecycle manually, then configure a reusable policy. | Players must manually repeat already solved tasks. |
| Historical continuity (long-term) | Civilizations become archived, recoverable legacies rather than permanently active factories. | Old systems create permanent obligations or history is erased. |

> [!important] Differentiation rule
> A feature belongs in this prototype if it creates a decision involving **what an entity has been, what it is currently doing, or what it could become**. Features that merely add more resources or faster production are secondary.

### What is actually being subverted?

| Conventional assumption | Prototype alternative |
| --- | --- |
| Workers exist to manufacture products. | Workers also become future products. |
| Machines become obsolete and are replaced. | Service history makes old machinery a valuable input. |
| Raw material properties are determined at acquisition. | Important properties can be cultivated through use. |
| The technology tree precedes advanced objects. | Advanced objects can precede knowledge of how to manufacture them. |
| Maximizing uptime is always desirable. | Retiring a productive asset may be the best investment. |
| Production is an expanding network of permanent lines. | Production is a network of renewable lifecycles. |

---

## 3. Player experience and core loop

### Core loop

```mermaid
flowchart LR
    A[Recover remains] --> B{Choose processing route}
    B --> C[Extract materials]
    B --> D[Reanimate intact]
    B --> E[Recover knowledge]
    C --> F[Assemble worker]
    F --> G[Assign productive work]
    D --> G
    G --> H[Accumulate affinity]
    H --> I{Keep or retire?}
    I -->|Continue| G
    I -->|Retire| J[Harvest materials and imprints]
    J --> C2[Build successor]
    E --> C2
    C2 --> K[Operate advanced machine]
    K --> L[Harvest its acquired properties]
    L --> C2
```

### Player decisions

| Frequency | Decision |
| --- | --- |
| At acquisition | Preserve the identity, extract materials, or recover knowledge? |
| At construction | Which scarce resources should be committed to a new asset? |
| During operation | Assign work, allocate energy, prioritize outputs and resolve bottlenecks. |
| At lifecycle transitions | Retain a useful producer or dismantle it for valuable acquired traits? |
| At system level | Define and refine a policy that performs those decisions automatically. |

### The critical trade-off

An experienced stoker is currently useful because it produces mana. Dismantling it makes heat imprints available, which are necessary for manufacturing an echo furnace. The player must choose between present productive capacity and future technology.

This is not intended to be a permanent loss of progress. A well-designed system makes retirement an anticipated and useful transition.

### Example sequence

1. Recover two ordinary remains and reanimate one as a stoker.
2. Dismantle the other to obtain bones, marrow and grave ash.
3. Feed ash to the stoker; it generates mana and acquires thermal affinity.
4. Use mana to operate an archivist that produces survey records.
5. Spend survey records to recover a fallen smith and an ancient hearth.
6. Study the hearth to reveal its thermal recipe and hybrid clues.
7. Decide whether to interrogate the smith immediately or employ it and recover its testimony later.
8. Retire the stoker to obtain heat imprints.
9. Manufacture a thermal echo furnace from recovered materials and a heat imprint; operate it until its predecessor core is recoverable.
10. Manually cultivate both affinities on one worker and retire it to discover the runic imprint.
11. Retire the echo furnace and reconstruct the ancient runic furnace from its core and a runic imprint.
12. Automate a demonstrated worker lifecycle and observe repeated retirement and replacement without intervention.

---

## 4. Resources and entities

### 4.1 Stackable resources

| Resource | Meaning | Primary source | Primary use |
| --- | --- | --- | --- |
| Bone | Structural material | Dismantling remains; retiring workers | Worker and furnace assembly |
| Marrow | Magical binding reagent | Dismantling remains | Worker and furnace assembly |
| Grave ash | Residual decay material | Dismantling and retirement | Fuel for stokers and furnaces |
| Mana | Available magical energy | Baseline source, stokers, furnaces | Binding, archival work, surveys, fabrication |
| Survey records | Actionable knowledge of ruins | Archivist work | Targeted recovery expeditions |
| Heat imprint | Thermal property | Thermal retirement pathway | Echo furnace fabrication |
| Archive imprint | Archival property | Archival retirement pathway | Direct targeted recovery without survey records |
| Runic imprint | Hybrid thermal + archival property | Hybrid retirement pathway | Runic furnace reconstruction |

> [!note] Why two kinds of knowledge?
> Survey records are stackable operational resources. Recovered testimony and blueprints are persistent discoveries. The latter are not spent and do not behave like generic research points.

### 4.2 Non-fungible inputs and assets

| Entity | Properties retained | Processing possibilities |
| --- | --- | --- |
| Common remains | Origin type | Dismantle or reanimate intact |
| Fallen smith | Smith identity and unrecovered testimony | Dismantle, interrogate, or reanimate intact |
| Ancient runic hearth | Artifact type and recoverable construction clues | Study or install as a working relic |
| Recovered furnace core | Predecessor ID, inherited thermal property | Consume in runic furnace fabrication; no independent production |
| Undead worker | Origin, current assignment, productive service counters | Continue working, reassign, or retire |
| Echo / runic furnace | Generation, inherited property, predecessor reference and productive service counter | Continue working or retire |

Identities are mechanically meaningful but deliberately limited. The prototype does not generate unique names, personalities or unrestricted trait combinations.

### 4.3 Persistent discoveries and mastery

- **Smith testimony:** optional corroborating clue about binding service-derived properties; not a mandatory second research key.
- **Hearth analysis:** reveals the thermal furnace recipe and the goal of reproducing the original hearth's dual-output capability.
- **Thermal / archival / runic affinity:** discovered on successful manual extraction of the corresponding imprint. A hybrid extraction may reveal both base affinities only as clues; each base imprint must be recovered independently to count toward completion.
- **Runic recipe:** becomes fully visible when hearth analysis and runic affinity are both known. Successful reconstruction verifies the process.
- **Mastery:** successful manual completion of a lifecycle pathway (assignment, qualifying work, retirement and successful receipt of its outputs) unlocks automation for that pathway. Mastery flags are distinct from recipe knowledge.

Discoveries and mastery flags persist within the save. They are not currencies and cannot be spent. Repeated recovery does not grant duplicate unlock rewards.

### 4.4 Starting inventory

| Item | Starting quantity |
| --- | ---: |
| Common remains | 6 |
| Mana | 6 |
| Bone, marrow, ash | 0 each |
| Survey records and imprints | 0 |
| Workers, artifacts, discoveries | 0 |

A mana well supplies 1 mana per cycle without input. A graveyard supplies 1 common remains every 3 cycles. These baseline sources prevent permanent economic softlocks.

---

## 5. Node graph and logistics

### 5.1 Graph model

The graph is a functional production network, not simply a visualization of global resource totals. Nodes are processors, sources, stores or policy-controlled asset slots. Directed edges determine where typed outputs can go.

There are no distances, movement speeds, conveyor geometry, electricity wiring or pathfinding. Moving a node is cosmetic and never alters throughput. One connection can transport any quantity allowed by its ports and destination capacity.

```mermaid
flowchart LR
    G[Graveyard] --> R[Remains store]
    R --> D[Dismantler]
    R --> B[Binder]
    D --> O[Bone store]
    D --> M[Marrow store]
    D --> A[Ash store]
    O --> B
    M --> B
    B --> W[Undead reserve]
    W --> S[Stoker station]
    A --> S
    S --> N[Mana store]
    N --> B
    N --> V[Archive station]
    W --> V
    V --> Q[Survey record store]
    Q --> X[Recovery expedition]
    N --> X
    S -->|Retire| H[Retirement station]
    V -->|Retire| H
    H --> O
    H --> A
    H --> T[Imprint stores]
```

For readability, the diagram omits several connections, including the baseline mana well and furnace construction branches.

### 5.2 Node catalogue

| Node | Function | Initial availability |
| --- | --- | --- |
| Graveyard | Periodically supplies common remains | Preplaced |
| Mana well | Generates baseline mana | Preplaced |
| Typed store | Holds one stackable resource or entity category | Preplaced as needed; additional stores free within cap |
| Dismantler | Extracts several materials from one corpse | Available |
| Binder | Reanimates intact remains or assembles a blank worker | Available |
| Stoker station | Assigns workers to ash-to-mana conversion | Available |
| Archive station | Assigns workers to mana-to-survey conversion | Available |
| Retirement station | Converts experienced assets into materials and imprints | Available |
| Expedition | Recovers smiths or relics from known locations | Unlocked after first survey record |
| Interrogation chamber | Recovers smith testimony | Unlocked when first smith is recovered |
| Relic workbench | Studies a hearth or installs it | Unlocked when first hearth is recovered |
| Furnace forge | Assembles a furnace | Thermal recipe unlocked by hearth analysis; runic recipe by hybrid discovery |
| Furnace station | Operates an installed relic or manufactured furnace | Unlocked with relevant asset |
| Sink / interment | Discards selected surplus resources | Available after first blocked output or via build menu |

### 5.3 Connection rules

- A connection can only join compatible typed ports.
- Asset links transport individual entities; resource links transport integer quantities.
- Stores can serve multiple processors. When supply is scarce, configured priority determines allocation, then a deterministic rotating order breaks ties.
- Outputs may route to multiple compatible stores in declared order. A multi-output recipe can execute only when **all** of its outputs have available destination capacity or an explicitly configured overflow destination.
- No resources are duplicated when an edge branches.
- An output from cycle N becomes usable in cycle N+1. Cycles in the graph are legal; zero-time recursive production is not.
- Unconnected output ports block production unless the player explicitly discards that output.
- The first implementation may use a shared typed store per resource; graph links still determine connectivity and valid routing.

### 5.4 Throughput and capacity

| Parameter | Initial value |
| --- | ---: |
| Maximum nodes | 40 |
| Dismantlers / binders / retirement stations / expeditions | Up to 2 of each |
| Stoker and archive stations | Up to 2 of each; 3 worker slots per station |
| Furnace stations | Up to 2; 1 asset slot each |
| Furnace forge, relic workbench, interrogation chamber | 1 each |
| Ordinary resource store | 30 units per store |
| Mana store | 40 units per store |
| Survey record store | 30 units per store |
| Imprint store | 20 units per store |
| Remains, relic and core stores | 12 entities per store |
| Undead reserve | 6 workers per store |

Basic graph nodes are free within these caps. **Actual productive assets** require resources. The caps are technical and balancing constraints, not the intended final game's economy.

### 5.5 Automation policies

A node exposes a compact policy panel rather than requiring a scripting language.

| Policy | Example |
| --- | --- |
| Input filter | Dismantle common remains only; preserve smiths. |
| Minimum reserve | Maintain at least two active stokers before assigning surplus workers elsewhere. |
| Resource threshold | Stop dismantling when bone stock reaches 24. |
| Routing priority | Assign reserve workers to the stoker station before the archive. |
| Retirement threshold / pathway | Retire after 4 thermal cycles for a heat imprint; or after 4 thermal and 4 archival for a runic imprint. |
| Replacement requirement | Retire only when a compatible replacement is ready in the reserve. |
| Overflow | Block, redirect to another store, or discard selected surplus. |
| Targeted acquisition | Recover smith only until its optional clue is known; recover hearth until analyzed. |

Basic source, routing and processing automation is available from the start to avoid artificial clicking. Automatic lifecycle selection, reassignment and retirement are gated per manually demonstrated pathway. The player can inspect policies beforehand; the UI identifies missing mastery. One successful demonstration suffices, with no repetition tax.

For hybrid policies, use a fixed two-stage assignment route (thermal then archival, or the reverse) with minimum productive-cycle thresholds. Order has no effect on property eligibility. A policy never silently switches extraction type. The policy can be edited, paused, manually overridden or copied within the existing configuration UI; no scripting or arbitrary Boolean expression builder is required.

A replacement is an eligible blank or common worker in reserve. A guarded retirement reserves the replacement and all output space atomically. For hybrid role transfers, wait for the destination slot rather than displacing another worker. A worker retains its accumulated experience while waiting.

The minimum reserve and replacement rules use actual assigned workers, not workers currently able to operate. The player sees both staffing and operating status separately.

> [!example] Example lifecycle rule
> If the thermal pathway has been manually demonstrated, a common stoker has at least 4 productive thermal cycles, a common replacement is ready, and retirement outputs can be accepted, retire the oldest qualifying stoker using the thermal pathway. Assign the replacement immediately after the transition commits. Otherwise keep the current stoker operating.

### 5.6 Minimizing restructuring

- Group a working production branch into a named module (e.g. *Stoker lifecycle*).
- Collapse the module visually without stopping production.
- Keep existing nodes and their connections active while planning new branches.
- Allow copying a validated lifecycle policy within the prototype; whole-graph duplication and cross-civilization templates are deferred.
- Do not force players to rebuild old lines merely because a new resource or recipe is unlocked.

---

## 6. Lifecycle and provenance

### 6.1 Entity state machine

```mermaid
stateDiagram-v2
    [*] --> Remains
    Remains --> Materials: Dismantle
    Remains --> Reserve: Bind intact
    Materials --> Reserve: Assemble blank worker
    Reserve --> Active: Assign
    Active --> Reserve: Unassign
    Active --> Retired: Retire
    Reserve --> Retired: Retire
    Retired --> Materials: Recover base materials
    Retired --> Imprints: Recover acquired traits
```

The retired worker is consumed exactly once. Recovering materials and imprints is one atomic operation, not separate operations that could duplicate an asset.

### 6.2 Worker types and provenance

- **Blank worker:** assembled from fungible bones and marrow; no inherited identity or special testimony.
- **Common revenant:** reanimated directly from common remains; mechanically equivalent to a blank worker for the prototype's two jobs.
- **Smith revenant:** preserves the smith's identity and optional recoverable testimony. Has no numerical production bonus; its value lies in the additional clue pathway.

Direct reanimation preserves identity and saves a separate dismantle/assembly step. Assembly from parts allows stockpiled materials to be converted into workers without requiring intact remains.

### 6.3 Productive service

Workers retain two integer counters: `thermalService` and `archiveService`.

- A successful stoker cycle increments `thermalService` by 1.
- A successful archivist cycle increments `archiveService` by 1.
- Waiting, blocked output, insufficient input, pause and unassigned time produce no service.
- Reassignment does not reset prior service.
- A worker cannot operate in two roles in the same cycle.
- Service counters do not increase automatically with wall-clock age.

This distinction prevents the optimal strategy from becoming leaving unused workers in storage until they mature.

### 6.4 Qualitative imprint selection

Retirement always recovers the base material outputs and **at most one** selected property imprint. Eligibility is deterministic and based on committed productive work, not elapsed age.

| Pathway | Minimum service | Property recovered | Unique use |
| --- | --- | --- | --- |
| Plain | None | None | Recover structural material only |
| Thermal | Thermal ≥ 4 | 1 heat imprint | Bind a thermal furnace capable of efficient ash conversion |
| Archival | Archive ≥ 4 | 1 archive imprint | Locate a known expedition target without spending survey records |
| Runic | Thermal ≥ 4 AND archive ≥ 4 | 1 runic imprint | Bind a furnace that produces mana and survey records together |

These thresholds and yields are **provisional tuning choices**, not accepted numerical requirements. The hybrid requires both experiences on the same worker; combining two separately harvested base imprints is not a substitute. Order is irrelevant. A worker qualifying for several routes must select one; unused affinity potential is lost when the worker is consumed. A player can deliberately choose a base property instead of a hybrid. No extra tiers, mutation, randomness or increasing imprint quantity for longer service in this build.

Longer service remains useful for ordinary output and for reaching a second affinity threshold. Once the desired pathway is eligible, the choice is whether to keep the producer working or transform it. The aim is a meaningful use-versus-transformation decision, not an arbitrary wait for a larger reward.

Before discovering the hybrid, the interface provides artifact clues and indicates promising dual experience without revealing the exact threshold. Manual experimental retirement can attempt an indicated undiscovered pathway. If ineligible, show which experience is insufficient; do not consume the worker. Successful first extraction reveals exact eligibility permanently. All known pathways preview their exact outputs.

### 6.5 Selective industrial inheritance

An asset can carry **one active inherited property**. Worker service counters describe acquired experience rather than inherited property slots. For this small prototype, workers start blank and the implemented transfer targets are furnaces; inherited-worker construction is deferred.

- An echo furnace consumes one heat imprint and has thermal affinity. It converts ash to mana more efficiently than a stoker.
- After 12 productive cycles (provisional), retiring the echo furnace yields one identifiable recovered furnace core. This core is a predecessor component carrying provenance, not a fourth affinity or a stackable upgrade currency.
- The runic furnace consumes one core plus one runic imprint and fresh structural materials. Its only active property is runic; it produces mana and survey records from the same ash input. It does not automatically inherit every property of the predecessor.
- A core can be recovered from a qualifying first-generation echo furnace only once. Its ID and predecessor ID survive transfer into the successor. The original furnace and its core cannot both remain operational.
- A runic furnace may be retired for base materials, but cannot generate another core or duplicate its consumed imprint. Further generations are deferred.
- Consumed imprints do not automatically return. Permanent discoveries remain available even when their original physical sources are gone.

The runic furnace is a specialization, not a mandatory superior mana generator. It has the same mana output as the echo furnace but an additional survey output which can also block production if unmanaged. This makes the inherited capability useful without eliminating the need for separate archive work and lifecycle cultivation.

> [!important] Manual before automation
> Prove each extraction pathway once through manual productive service and retirement; thereafter select and automate that pathway. Automating known work must not require rediscovering the recipe or manually selecting properties for every asset.

### 6.6 Retirement preview

Before confirming a manual retirement or enabling a policy, show:

- Current output per cycle and what productive capacity will be lost.
- Immediate material and imprint returns.
- Eligibility and progress toward the selected known pathway, or a clue for an undiscovered pathway.
- Whether the asset carries unrecovered testimony.
- Whether a replacement is available and whether output capacity is sufficient.

> [!important] No routine failure from aging
> Workers do not randomly break, decay into uselessness, demand maintenance, or die after a fixed time. Retirement is a deliberate production operation. This isolates the intended decision from compulsory upkeep.

---

## 7. Reverse research

### Guided artifact-driven discovery

One advanced artifact anchors the prototype: the **ancient runic hearth**. Copies are recoverable so an irreversible choice cannot permanently block progression. It offers a known goal (recover dual-output technology) and partial evidence, not a fully revealed recipe or a blind combination puzzle.

```mermaid
flowchart TD
    A[Recover ancient runic hearth] --> B{Choose fate}
    B -->|Install intact| C[Relic produces mana]
    B -->|Study| D[Reveal thermal recipe and dual-affinity clues]
    F[Optional fallen smith testimony] --> D
    D --> E[Build and operate echo furnace]
    E --> G[Retire furnace for predecessor core]
    D --> H[Experiment with thermal and archival service]
    H --> I[Discover runic imprint]
    I --> J[Reveal exact runic recipe]
    G --> K[Reconstruct runic furnace]
    J --> K
    K --> L[Verify recipe and demonstrate automated lifecycle]
```

### Information and failure rules

- Studying the hearth consumes it, permanently reveals the thermal recipe, and identifies the missing hybrid capability. The player can install it instead for immediate mana production, forfeiting its fragile construction echo; this trade-off is previewed.
- Optional smith testimony offers a clearer clue that the two affinities must be cultivated in one entity. It is not a separate mandatory unlock. A smith can be interrogated, animated and later retired, or dismantled; the latter loses testimony.
- The player sees the intended result and relevant service roles; the exact hybrid threshold and runic fabrication recipe remain unknown until discovery. The retirement preview communicates insufficient progress without revealing an exact undiscovered threshold. Exact requirements are permanently transparent after successful extraction.
- Failed experimental eligibility checks do not consume the entity. They identify a missing or insufficient affinity. This is deterministic, not an RNG or research-currency system.
- After a runic imprint is obtained and the hearth analyzed, reveal the complete runic recipe. Successful fabrication verifies it. Repeated experiments do not earn extra research rewards.
- Recovered smiths and hearths remain available via repeatable expeditions. Known discoveries persist through all graph edits and retirements.

### Scope boundary

One artifact type, two base affinities, one hybrid, one principal breakthrough. Survey records are operational expedition inputs, not generic science points. No additional research tree, research minigame or randomized recipes.

> [!question] Hypothesis under test
> Does guided investigation produce genuine discovery rather than a disguised unlock checklist? Test whether players can infer the dual-service pathway from the hearth's clues and whether informative feedback makes experimentation enjoyable.

## 8. Economy and initial balance

### 8.1 Timing

One simulation cycle = 10 seconds of running game time. All per-cycle values are integers. Each normal processing node executes at most one recipe per cycle. Worker stations execute independently per occupied slot; each worker may perform at most one productive operation per cycle.

A cycle counter is visible, and pauses halt all simulation. A debug-only speed multiplier is not a player progression mechanic.

### 8.2 Recipe table

All quantities below are tunable. A dash means no stackable input or no stackable output.

| Process | Inputs | Outputs / effects | Duration |
| --- | --- | --- | --- |
| Mana well | — | 1 mana | 1 cycle |
| Graveyard | — | 1 common remains | Every 3 cycles |
| Dismantle common or smith | 1 remains | 3 bone, 1 marrow, 2 ash; smith testimony lost | 1 cycle |
| Bind intact | 1 remains, 2 mana | 1 worker; origin retained | 1 cycle |
| Assemble blank worker | 3 bone, 1 marrow, 2 mana | 1 blank worker | 1 cycle |
| Stoker work | 1 ash | 3 mana, +1 thermal service | 1 cycle per worker |
| Archivist work | 1 mana | 1 survey record, +1 archive service | 1 cycle per worker |
| Retire worker | 1 worker | 2 bone, 1 ash, at most 1 selected eligible imprint; optional testimony if eligible | 1 cycle |
| Recover smith | 4 survey records, 2 mana | 1 fallen smith | 1 cycle |
| Recover hearth | 8 survey records, 3 mana | 1 ancient hearth | 1 cycle |
| Imprint-guided smith recovery | 2 mana, 1 archive imprint | 1 fallen smith (no survey records needed) | 1 cycle |
| Imprint-guided hearth recovery | 3 mana, 1 archive imprint | 1 ancient hearth (no survey records needed) | 1 cycle |
| Interrogate smith | 1 fallen smith | Smith testimony flag | 1 cycle |
| Study hearth | 1 ancient hearth | Echo furnace blueprint flag | 1 cycle |
| Install hearth | 1 ancient hearth | 1 working relic (no blueprint) | 1 cycle |
| Operate working relic | 1 ash | 4 mana | 1 cycle |
| Forge echo furnace | 4 bone, 2 marrow, 1 heat imprint, 4 mana; hearth analysis | 1 thermal echo furnace | 1 cycle |
| Operate first-generation furnace | 1 ash | 5 mana, +1 furnace service | 1 cycle |
| Retire echo furnace | 1 echo furnace | 3 bone, 1 ash; 1 recovered furnace core if service ≥ 12 | 1 cycle |
| Forge runic furnace | 4 bone, 2 marrow, 1 runic imprint, 1 recovered furnace core, 4 mana; runic recipe known | 1 second-generation runic furnace | 1 cycle |
| Operate runic furnace | 1 ash | 5 mana, 1 survey record, +1 furnace service | 1 cycle |
| Retire runic furnace | 1 runic furnace | 3 bone, 1 ash; no core or imprint | 1 cycle |
| Interment | Selected item or resource | Nothing; explicit loss | On demand, up to 10 units per cycle per sink |

An installed relic can be decommissioned into 1 ash at the retirement station, with no discovery or furnace core. This avoids permanently occupying a furnace slot.

### 8.3 Why these numbers exist

- A direct bind commits an intact body and forgoes its immediate materials; a dismantle supplies enough bone and marrow to assemble one blank worker, plus ash.
- Retiring a worker returns less bone than assembly costs and no marrow. Recycling alone cannot generate unlimited replacement bodies.
- Ash is a coproduct, not a universal trash resource. It fuels production, but it can still accumulate if the player favors archival work or if mana storage fills.
- The baseline mana well can support a single continuously productive archivist in steady state, provided output storage has space; other mana consumers compete with that flow.
- The furnace improves mana per ash rather than increasing graveyard supply. Its benefit depends on what the network actually needs.
- Archive imprints offer an alternative use of retired archivists: spend an imprint to bypass survey requirements for targeted recovery.

### 8.4 Example lifecycle balance

Consider a stoker performing 10 productive cycles before retirement, followed by an intact replacement.

| Item | Per lifecycle |
| --- | ---: |
| Ash consumed during service | 10 |
| Mana produced | 30 |
| Mana spent on replacement bind | 2 |
| Ash recovered at retirement | 1 |
| Bone recovered at retirement | 2 |
| Heat imprint recovered | 1 |
| Intact remains needed for replacement | 1 |

This is **not** a closed material loop: the 9 net ash needed must come from dismantling new remains or other existing stock. It also excludes expedition, archive and furnace demands.

If ordinary corpses are the sole additional source of ash, 4.5 dismantles per lifecycle are needed on average (9 ash / 2). Together with one intact replacement, the line needs 5.5 common bodies per 10 productive cycles, which exceeds the baseline supply of 10/3 bodies over the same interval. Thus a single stoker cannot operate continuously forever on the baseline graveyard alone at these settings.

The player can still operate it intermittently, store ash ahead of time, prioritize a furnace, or run a slower retirement/production policy. This is intentional as an initial constraint, but must be tested: if the source starvation feels like waiting rather than engineering, increase supply or provide a meaningful acquisition upgrade.

### 8.5 Sustainable reference configuration

For the initial tuning target, use the following *average* budget over 30 cycles, assuming the graveyard is not blocked and no external sources of common remains are added:

| Flow | Quantity per 30 cycles |
| --- | ---: |
| Graveyard supply | 10 remains |
| Dismantled | 8 remains |
| Bound as replacements | 2 remains |
| Ash produced by dismantling | 16 |
| Ash produced by 2 worker retirements | 2 |
| Total sustainable ash demand | 18 |
| Example stoker work | 10 cycles (10 ash) |
| Example furnace work | 8 cycles (8 ash) |
| Mana from well | 30 |
| Mana from stoker + first-generation furnace | 30 + 40 = 70 |
| Binding mana cost for 2 replacements | 4 |

This is a capacity illustration, not a verified optimal schedule or a complete simulation: archive staffing, testimony, exact retirement thresholds, graph delivery latency, output storage and one-off fabrication costs must be supplied by the actual configuration. It illustrates why throughput targets should be based on sustainable input rates rather than installed machine count.

### 8.6 Balancing the retirement decision

| Service history | Eligible property choices | Decision |
| --- | --- | --- |
| 4 thermal | Thermal | Retire now or retain useful labor |
| 4 archival | Archival | Retire now or retain survey production |
| 4 thermal + 4 archival | Thermal, archival, runic | Specialize or extract the hybrid |
| 10 thermal | Thermal | Extra labor output, not extra imprint yield |

Early retirement maximizes property extraction per productive cycle but consumes more replacement bodies and binding mana. Late retirement retains output and may enable hybrid specialization after reassignment. Neither policy should dominate for all network conditions.

> [!warning] Tuning risk
> The unchanged graveyard rate and 12-cycle furnace maturation may make the new hybrid milestone exceed the 10–20 minute session target. This is not yet simulated. First run a deterministic reference playthrough and tune source rates, thresholds or initial stock before adding acquisition mechanics. The budget in §8.5 is illustrative only; it omits hybrid service, runic survey output and fabrication costs.

### 8.7 Preventing positive feedback from becoming trivial

- No process may create a worker or furnace without material input.
- Retirement consumes the original entity; recovered traits cannot be harvested twice.
- Imprints only accumulate on completed work, which itself consumes an input.
- Baseline resources renew over time, but storage and finite process capacity limit accumulation.
- A persistent discovery cannot be repeatedly redeemed for a reward.
- Do not add compounding percentage multipliers until the lifecycle decision is proven engaging.

---

## 9. Progression and completion

Progression follows **discover → experiment → transform → automate**. Accumulation is a supporting resource constraint, not the goal.

| Phase | Player learns | Required milestone |
| --- | --- | --- |
| I. Awakening | Typed routing and basic binding | Reanimate and operate a worker |
| II. Attunement | Productive service and retirement | Manually recover both base properties from separate qualifying retirements |
| III. Inheritance | Artifact-guided reconstruction | Analyze hearth and forge an echo furnace with thermal inheritance |
| IV. Synthesis | Dual-role service and selective extraction | Discover the runic imprint |
| V. Reconstruction | Generational succession | Operate and retire the echo furnace; forge and operate a runic successor with its core |
| VI. Autonomy | Mastery-based lifecycle policies | Pass the repeatable lifecycle test |

Milestones may overlap or be completed in different orders where prerequisites permit.

### Completion objectives

- [ ] Discover thermal and archival affinities through manual extraction of each base imprint.
- [ ] Discover the single hybrid affinity through manual extraction.
- [ ] Transfer a property into a constructed echo furnace and use its recovered core in the reconstructed runic furnace.
- [ ] Successfully operate the runic furnace, demonstrating its dual-output capability.
- [ ] Pass a 20-cycle autonomy test with no manual processing, staffing, routing, inventory or policy changes. At least two automatic retirements with replacement must occur on the same validated lifecycle policy, at least four productive worker cycles must occur, and at least four productive runic furnace cycles must occur. No negative inventories, duplicated assets or broken replacement guards are permitted.

The two-transition requirement is a provisional definition of repeatability, not proof of perpetual sustainability. The test can be abandoned and restarted without penalty. A passing result does not establish that reserves remain sustainable indefinitely; log resource drift separately. The reference playthrough must verify feasibility and tune the window if necessary.

> [!note] End of proof of concept
> Completion does not force a reset. The player can continue experimenting. Civilization-scale succession and historical sedimentation are accepted full-game direction, not implemented prototype requirements. See [[#15. Long-term design — civilization succession]].

### Onboarding approach

Introduce relevant systems using optional objectives. Explain the visible trade-offs and provide clues without prescribing an optimal solution. Present basic routing automation immediately, and lifecycle automation after the relevant successful manual experiment. Do not make the player repeat a demonstrated path simply to unlock its policy.

## 10. Interface and presentation

### 10.1 Screen layout

```text
+--------------------------------------------------------------------+
| MORTIFACTURE     Cycle 024  [Pause]    [Objectives]    [Save]         |
| Bone 12 | Marrow 4 | Ash 8 | Mana 19 | Records 6 | Imprints 2       |
+-------------+----------------------------------+-------------------+
| BUILD       | PRODUCTION GRAPH                 | SELECTED NODE     |
|             |                                  |                   |
| Sources     | [Graveyard] --> [Remains]        | Stoker station    |
| Stores      |                    |             | Workers: 2/3      |
| Processing  |              [Dismantler]        | Ash: -2/cycle     |
| Workers     |                |    |            | Mana: +6/cycle    |
| Discovery   |             [Ash] [Bone]         |                   |
| Machinery   |                |                 | Service: 3 / 4    |
|             |             [Stoker] --> [Mana]  | Retire at: 4      |
|             |                |                 | Require reserve  |
|             |             [Retirement]         | [Inspect worker]  |
+-------------+----------------------------------+-------------------+
| STATUS: Dismantler blocked — marrow store full | [View cause]       |
+--------------------------------------------------------------------+
```

The top bar totals inventory across stores for convenience; totals do not imply that every processor can access every store.

### 10.2 Node information

Every node should display its type, current state, nominal and recent actual throughput, key buffer levels, and a clear reason when blocked.

Node states:

- Running
- Waiting for source timer
- Waiting for input
- Output blocked
- No compatible worker / asset
- Paused by player or policy
- Locked by discovery

The status inspector traces a blocked input or output to its store, connection or competing consumer. Recent throughput is averaged over the last 10 cycles; instantaneous rates are labeled separately.

### 10.3 Worker information

| Field | Example |
| --- | --- |
| Identity | Worker #07 — common revenant |
| Assignment | Stoker station A |
| Thermal service | 8 productive cycles |
| Archive service | 0 productive cycles |
| Current recovery | 2 bone, 1 ash; thermal imprint eligible |
| Other known pathway | Runic: requires 4 archive cycles in addition |
| Policy | Thermal pathway, retire at ≥4; replacement required; mastery verified |
| Current condition | Waiting for ash |

### 10.4 Presentation style

Dark workshop, muted parchment, bone-white structural elements, violet knowledge effects and green mana effects. Use restrained animation to communicate actual resource movement and state transitions. No explicit gore is needed; the subject can be conveyed through silhouettes, symbols and magical effects.

Feedback priorities:

- A clear visual distinction between material, asset and knowledge links.
- Visible accumulation of experience in working assets.
- A brief transformation effect on retirement and successor fabrication.
- Readable icons with text labels; no status encoded solely by color.
- Adjustable animation intensity, pause, and readable zoom.

---

## 11. Simulation and persistence

### 11.1 Implementation-neutral data model

```typescript
type ResourceId =
  | 'bone' | 'marrow' | 'ash' | 'mana' | 'survey'
  | 'heatImprint' | 'archiveImprint' | 'runicImprint';

type Remains = {
  id: string;
  origin: 'common' | 'smith';
};

type Worker = {
  id: string;
  origin: 'common' | 'smith' | 'assembled';
  thermalService: number;
  archiveService: number;
  assignedNodeId: string | null;
};

type Furnace = {
  id: string;
  generation: 1 | 2;
  inheritedProperty: 'thermal' | 'runic';
  predecessorId: string | null;
  service: number;
  assignedNodeId: string | null;
};

type FurnaceCore = {
  id: string;
  predecessorId: string;
};

type Artifact = {
  id: string;
  kind: 'ancientHearth';
  state: 'recovered' | 'installed';
};

type Node = {
  id: string;
  type: string;
  position: { x: number; y: number };
  enabled: boolean;
  config: Record<string, unknown>;
  resourceBuffer?: Partial<Record<ResourceId, number>>;
  entityIds?: string[];
};

type Edge = {
  id: string;
  fromNode: string;
  fromPort: string;
  toNode: string;
  toPort: string;
  priority: number;
};

type GameState = {
  schemaVersion: number;
  cycle: number;
  discoveries: {
    smithTestimony: boolean; hearthAnalyzed: boolean;
    thermal: boolean; archival: boolean; runic: boolean;
    runicReconstructed: boolean;
  };
  // Track a manually completed qualifying pathway independently of knowledge.
  mastery: { thermal: boolean; archival: boolean; runic: boolean };
  nodes: Node[];
  edges: Edge[];
  remains: Remains[];
  workers: Worker[];
  furnaces: Furnace[];
  furnaceCores: FurnaceCore[];
  artifacts: Artifact[];
  // Also persist manual experiment state, queued outputs, allocation cursors,
  // entity ID counter, source timers and objective state.
};
```

The state must enforce that each entity (including recovered cores) belongs to exactly one store, station or pending transfer. Derive recipe availability from discovery flags. Persist manual-path eligibility and policy mastery; an attempted automated transition cannot unlock its own mastery. `assignedNodeId` is a reference, not a duplicate entity. The implementation may choose normalized records instead of arrays.

### 11.2 Deterministic cycle execution

```text
1. Apply queued player graph and policy edits at the cycle boundary.
2. Deliver previously committed outputs to their reserved destinations.
3. Update due source timers and snapshot eligible inputs and free output capacity.
4. Generate eligible requests from source, processing and worker nodes.
5. Resolve retirement/replacement transitions first, then other requests
   using configured priority and rotating tie-break order.
6. Atomically reserve every required input, entity and output destination
   for each accepted request. Reject a request if any requirement fails.
7. Commit accepted requests: consume inputs, update service counters,
   set discovery flags, queue produced resources/entities for next cycle.
8. Update objective counters, actual throughput and blocked-state reasons.
9. Advance cycle counter; autosave at configured intervals.
```

Implementation details:

- Output capacity is reserved when a process commits. Queued outputs occupy that capacity until delivery; changing a connection cannot delete an already committed shipment.
- In v0.2, do not credit capacity freed by other requests during the same cycle. This conservative snapshot rule keeps allocation simple and deterministic, at the cost of possible one-cycle stalls.
- Automatic retirement and a required replacement are reserved as a single transaction. The retired asset does not perform work in that cycle; its replacement begins work on the next cycle.
- Worker service increases only when its work recipe commits successfully. A blocked output does not grant free experience.
- A source blocked by full storage does not accumulate an unlimited backlog. Its due output remains pending until space becomes available; then its timer restarts.
- Manual actions enqueue the same transaction types as automated policies; no alternate path can bypass resource costs. Automatic lifecycle transitions also require the relevant mastery flag. Set discovery and mastery only on successful qualifying transactions, never on an attempted or blocked action.
- Store deletion is disallowed while it contains resources, entities or reserved incoming shipments. Disconnecting is allowed at cycle boundaries; future output must use a valid route.

### 11.3 Offline behavior

**v0.2 does not simulate elapsed time while the game is closed.** Background-tab throttling and offline catch-up would obscure the initial test of lifecycle decisions and introduce a second simulation implementation prematurely.

Persist fractional progress toward the next cycle. On resume, restore exactly the saved simulation state; do not grant unearned wall-clock progression. While the document is open, advance by completed simulation cycles; if the browser suspends execution, pause rather than silently applying accelerated production.

A later offline mode should use the same deterministic rules, respect storage/automation policies, and compare online and offline outcomes from identical states before release. This is a deferred feature, not a claim that offline progression is unimportant to the target audience.

### 11.4 Persistence

- Browser-local save, autosave every 6 committed cycles and after major graph edits or milestones.
- Manual save and reset with confirmation.
- JSON export/import for reproducibility and sharing playtest states.
- Validate imported schema version, resource quantities, unique entity IDs, references and capacity invariants.
- No accounts, backend, telemetry server or network dependency required for the prototype.

### 11.5 Technical approach

Suggested, not mandated: TypeScript, a small deterministic simulation engine independent of rendering, and an HTML/SVG or lightweight graph UI. Use a unit-testable pure state transition function and a separate clock controller. The graph renderer should never own economy state. The design does not depend on a particular framework or engine.

---

## 12. Proof-of-concept testing

### 12.1 Research questions

| Question | Evidence to collect |
| --- | --- |
| Does service-derived history create meaningful choices? | Players choose different assignments and retirement thresholds for understandable reasons. |
| Does reverse manufacturing create interesting trade-offs? | Players choose intact use, extraction or research depending on current constraints. |
| Is succession enjoyable rather than tedious? | Players design an automated lifecycle instead of repeatedly replacing assets manually. |
| Does reverse research feel distinct? | Players describe discovering a process, not merely collecting unlock tokens. |
| Does the graph communicate cause and effect? | Players diagnose blocked output and shortages without external explanation. |
| Does the game work as an incremental? | Players voluntarily leave a functioning system running while planning or return to observe its progress. |

### 12.2 Prototype variants

Test the core mechanic before attributing enjoyment to the theme.

| Variant | Description |
| --- | --- |
| A — lifecycle | Full productive history, mutually exclusive qualitative properties, hybrid discovery and mastery-based automation. |
| B — fixed output comparison | Same setting, graph, costs and milestones, but properties obtained from ordinary recipes rather than worker service; match automation access and time-to-milestone approximately to A. Record remaining confounds. |
| C — optional ablation | Same as A, but runic fabrication uses an equivalent ordinary component instead of a retired predecessor core. Isolates the industrial inheritance mechanic. |

Counterbalance play order where possible. A small sample is exploratory, not statistically representative. Differences in tutorial, timing and resource balance should be recorded as possible confounds.

### 12.3 Participants and procedure

- Start with roughly 6–10 external participants familiar with automation or incremental games, including several who tend to abandon games due to late-game complexity or maintenance.
- Allow an unguided first session; observe points of confusion without supplying optimal strategies.
- Test each chosen variant for roughly 15–20 minutes or until completion, with comparable onboarding and starting state.
- Ask participants to explain one retirement decision, one routing decision and one discovery choice afterward.
- Offer free continuation; record whether they choose to keep experimenting, without treating voluntary play as proof of purchase intent.

### 12.4 Local event log

Log anonymized simulation events locally for voluntary export with the save:

| Event | Fields |
| --- | --- |
| `node_created` / `edge_created` | Cycle, types |
| `policy_changed` | Cycle, node, threshold or rule |
| `asset_bound` | Cycle, origin, route |
| `asset_reassigned` | Cycle, asset ID, previous/new role |
| `asset_retired` | Cycle, origin, service counters, selected pathway, outputs, manual/automatic |
| `mastery_unlocked` | Cycle, pathway |
| `experiment_attempted` | Cycle, selected pathway, eligibility, clue or outcome |
| `process_blocked` | Cycle, node type, cause, duration |
| `artifact_processed` | Cycle, chosen pathway |
| `discovery_unlocked` | Cycle, discovery ID |
| `furnace_forged` | Cycle, generation |
| `autonomy_test_started` / `ended` | Cycle, result, failure reason |

No external analytics are required. Participants can inspect and choose whether to share exported data.

### 12.5 Provisional decision gates

> [!warning] These are proposed internal targets, not validated industry benchmarks or statistical thresholds.

| Metric | Target for an initial 8-person test |
| --- | --- |
| Understand why a worker gains imprints | At least 6/8 can explain it without prompting. |
| Demonstrate a deliberate retirement trade-off | At least 5/8 can identify why they retired or retained a worker. |
| Set an automatic retirement/replacement policy | At least 5/8 do so without developer intervention. |
| Identify a blocked coproduct | At least 6/8 diagnose an observed blockage using the UI, or a controlled test scenario. |
| Reach first manufactured furnace | At least 5/8 within a 20-minute session. |
| Prefer lifecycle variant | Directional evidence: at least 5/8 prefer A over B and give a mechanism-specific reason. |
| Voluntary further experimentation | Record behavior and reasons; no fixed pass threshold initially. |

### Interpretation

- If fixed output is equally or more enjoyable, history may be adding work rather than depth. Simplify or redesign the service mechanic.
- If everyone chooses the same lifecycle, tune replacement costs, operating value and alternative pathway usefulness before adding traits.
- If players repeatedly replace workers manually, improve policy discoverability or remove the source of compulsory replacement.
- If players spend most time waiting for ash or records, raise or diversify supply rather than adding arbitrary speed upgrades.
- If players enjoy the concept but cannot explain what is happening, solve graph readability before adding new systems.

A successful prototype demonstrates a gameplay hypothesis. It does **not** establish an untapped market, sales potential or pricing. Those require separate market research, a store pitch and a public demo.

---

## 13. Development scope and acceptance criteria

### Phase A — simulation foundation

- [ ] Implement resource stores, entity registry, unique IDs and typed transactions.
- [ ] Implement deterministic cycle, output reservations, allocation and source timers.
- [ ] Implement graveyard, mana well, dismantling and binding recipes.
- [ ] Verify finite storage, multi-output blockage, conservation of recipe inputs and rejection of invalid states.

### Phase B — signature mechanic

- [ ] Implement assignment, productive service and reassignment.
- [ ] Implement retirement previews, exclusive qualitative extraction and the single hybrid.
- [ ] Implement demonstrated-mastery gates, threshold policies, replacement guards and automatic reassignment.
- [ ] Verify one complete automated worker lifecycle.

### Phase C — progression

- [ ] Implement expeditions, smith provenance and exclusive processing choices.
- [ ] Implement artifact clues, informative experimental feedback, persistent discoveries and conditional recipe visibility.
- [ ] Implement both furnace generations, furnace service, uniquely identified predecessor core and runic dual output.
- [ ] Implement completion objectives and the autonomy test.

### Phase D — interface and persistence

- [ ] Create functional node canvas, typed connectors and inspector.
- [ ] Add source/consumer diagnostics, actual throughput and retirement previews.
- [ ] Implement pause, module collapse, onboarding objectives and save/export/import.
- [ ] Implement local event logging and comparison-variant configuration.

### Phase E — test and revise

- [ ] Run deterministic unit tests and complete a reference playthrough.
- [ ] Tune early waiting time and resource bottlenecks using the reference playthrough.
- [ ] Run external playtests of A and B; optionally test C if A demonstrates value.
- [ ] Record findings and update this GDD before expanding scope.

### Required deterministic test cases

| ID | Scenario | Expected result |
| --- | --- | --- |
| T01 | Dismantle with full marrow store | No input consumed; no partial outputs; reason identifies marrow. |
| T02 | Split one output between two stores | Total delivered equals recipe output; no duplication. |
| T03 | Worker starved of ash for 5 cycles | Thermal service unchanged. |
| T04 | Worker gains 10 thermal and 4 archive service; select runic | Exactly one runic imprint; no base imprints; worker consumed. A separate identical worker choosing thermal yields only heat. |
| T05 | Automatic retirement requires unavailable replacement | Retirement does not occur; worker remains assigned. |
| T06 | Replacement becomes available and outputs fit | Atomic retirement and assignment; no double work in that cycle. |
| T07 | Smith reanimated, worked and retired | Ordinary retirement outputs plus persistent testimony. |
| T08 | Smith dismantled | No testimony; repeat expedition can still recover another. |
| T09 | Hearth installed rather than studied | Working relic available; blueprint remains locked; another hearth recoverable. |
| T10 | Echo furnace retired before 12 productive cycles | No core; normal material recovery. |
| T11 | Echo furnace retired at 12 productive cycles | Exactly one uniquely identified predecessor core; asset removed. |
| T12 | Save/load during queued output | Shipment and capacity reservation persist exactly; no duplication or loss. |
| T13 | Identical state, policies and 100 cycles | Identical final state and deterministic event order. |
| T14 | Close/reopen game after elapsed wall time | Saved state resumes with no offline production in v0.2. |
| T15 | Autonomy test starts but all workers idle | Completion rejected; productive thresholds unmet. |
| T16 | Edit or remove a store with committed incoming output | Deletion blocked; reserved shipment remains deliverable. |
| T17 | Two nodes compete for one unit of mana | Only one consumes it; priority/tie-break deterministic. |
| T18 | Attempt automatic thermal retirement before mastery | Rejected; manual qualifying retirement unlocks thermal policy only. |
| T19 | Attempt hybrid extraction with insufficient archival service | No consumption; informative feedback; no discovery or mastery. |
| T20 | Qualifying hybrid work completed in either order | Same eligibility, exactly one runic imprint; no order-based bonus. |
| T21 | Study hearth, discover runic affinity and fabricate successor | Exact recipe revealed; predecessor core and imprint consumed, provenance retained; no duplicate successor from same core. |
| T22 | Runic furnace has full survey output store | Both outputs blocked atomically; no ash spent or service gained. |
| T23 | Autonomy test has only one automatic retirement | Completion rejected; two transitions on same policy required. |
| T24 | Save/load with discovered recipe and mastered pathway | Knowledge and mastery persist; unmastered pathways remain locked for lifecycle automation. |

### Explicitly deferred

Combat, individual limb crafting, procedural worlds, living civilization simulation, multi-species ecology, random loot, personality systems, spatial transport, physical animation of workers, infinite scaling, civilization succession / NG+, historical archaeology, multi-region networks, offline catch-up, multiplayer, modding and monetization.

These are not rejected as full-game features. They are excluded to isolate the central mechanic and reduce the cost of discovering that it does not work.

---

## 14. Risks and open decisions

| Risk | Prototype response |
| --- | --- |
| Necromancy is only cosmetic | Compare lifecycle mechanics to fixed-output control. |
| Retirement feels like maintenance | No forced expiration; guarded automatic replacement. |
| Every asset becomes bookkeeping | Track only two worker service counters and one furnace counter. |
| Scarcity creates excessive waiting | Renewable baseline supplies; instrument idle time and tune supply. |
| All roads lead to the same policy | Compare time efficiency against corpse efficiency; test multiple bottlenecks. |
| Coproducts force constant manual clearing | Typed routing, thresholds, visible blockers and opt-in overflow. |
| Research is merely an unlock checklist | Artifact clues, optional testimony, qualitative experiments and informative failures; evaluate player perception before adding research content. |
| Hybrid dominates all base paths | Exclusive selection; runic output introduces a distinct coproduct and no extra mana; tune distinct uses. |
| Automation mastery becomes artificial friction | One manual demonstration per path; basic routing available immediately; no unrelated unlock currency. |
| Irreversible decisions encourage restarting | Preview costs; repeatable recovery sources; no unique mandatory input. |
| Advanced furnaces trivialize early networks | Improve mana efficiency, not raw acquisition; preserve older branches' utility. |
| Progression depends on waiting rather than planning | Measure time spent with no actionable decisions; adjust timers and thresholds. |
| Node graph becomes visually overwhelming | Typed ports, collapsible modules, inspector and small node cap. |

### Open decisions for a later revision

- [ ] Numerical balance: thresholds, source rates, initial resources and feasible session length after a reference playthrough.
- [ ] Whether current work performance should ever depend on acquired traits (deferred; current prototype uses service to change retirement outputs).
- [ ] How civilization decline is initiated and how legacies are valued, selected, recovered and bounded (full-game only).
- [ ] Whether later economies model living populations as a source of knowledge and remains.
- [ ] Whether resource acquisition becomes more active exploration.
- [ ] Offline simulation design and bounds (deferred).
- [ ] Marketing genre and commercial validation.

All seven foundational design decisions are accepted. The remaining items are tuning, implementation or future design questions, not prerequisites for extending prototype scope.

### Decision log

| Version | Decision | Rationale |
| --- | --- | --- |
| 0.1 | Browser-first, abstract graph | Fastest practical way to isolate economic design without pathfinding. |
| 0.1 | Discrete 10-second cycles | Transparent accounting and reproducible tests. |
| 0.1 | Productive service, not age | Makes history a consequence of work rather than waiting. |
| 0.1 | Two worker affinities | Demonstrates specialization and reassignment without combinatorial explosion. |
| 0.1 | Renewable common and targeted rare inputs | Allows irreversible choices without permanent softlocks. |
| 0.1 | No compulsory maintenance or prestige | Tests succession as voluntary progress, not a punishment. |
| 0.1 | No offline progress initially | Keeps simulation and behavioral test controlled. |
| 0.1 | Second-generation furnace as final milestone | Demonstrates that industrial history can be inherited, not merely worker recycling. |
| 0.2 | Mortifacture working title | Accepted; formal clearance pending. |
| 0.2 | Lifecycle engineering first; generational improvement second | Distinguishes the game from standard throughput optimization. |
| 0.2 | Qualitative affinity + one hybrid | Two roles, one hybrid, no sequence dependence. |
| 0.2 | Selective inheritance and limited synthesis | One active property, consumed imprints, permanent knowledge. |
| 0.2 | Manual experimentation → mastery → policy automation | Solved decisions should not become repetitive chores. |
| 0.2 | Guided artifact-driven discovery | Deterministic, informative failures and transparent known recipes. |
| 0.2 | Milestones → succession → autonomy | Complete a single meaningful loop instead of endless resource accumulation. |
| 0.2 | Same-world civilization succession | Historical sedimentation, selective active inheritance and archived operational systems; outside prototype. |

> [!summary] Definition of success
> A player understands that a functioning worker is simultaneously a producer and an unfinished future material. They intentionally decide when to transform it, build an automated network that carries out that decision, and use the result to construct a new generation of machinery. If that decision is not intrinsically interesting, the prototype has not validated the central concept, regardless of how attractive the necromancy theme is.


---

## 15. Long-term design — civilization succession

> [!important] Accepted full-game direction — NOT part of the proof of concept
> **The world does not reset. Civilization does.** Each loop is the rise and fall of a civilization cultivated by the same protagonist. NG+ continues the same world's chronology. History is permanent; operational complexity is temporary.

### 15.1 A lifecycle at civilization scale

```mermaid
flowchart LR
    A[Foundation] --> B[Development]
    B --> C[Maturity and autonomy]
    C --> D[Decline]
    D --> E[Harvest and archive]
    E --> F[Select active legacy]
    F --> A
    E --> H[Persistent historical layers]
    H -. optional excavation .-> A
```

Civilizations accumulate meaningful histories through their activities, just as workers accumulate properties through productive service. Their mature systems become raw material for future civilizations. The protagonist survives succession; the next loop is not an alternate timeline or an erased save.

### 15.2 Historical sedimentation and bounded persistence

| State | Persistence contract |
| --- | --- |
| Current civilization | Fully active production graph; ordinary simulation and policies |
| Archived civilization | Historical identity, milestones, selected provenance and recoverable remnants; no active node simulation |
| Learned recipes and discoveries | Permanent archive; searchable and reusable, no rediscovery requirement |
| Prior production graphs and policies | Read-only historical records or reusable templates; not live supply obligations |
| Selected legacy artifacts and properties | Limited active inheritance budget per civilization |
| Unselected physical assets | Inert archaeological remnants, recoverable selectively rather than passive infinite income |

The principal concession is explicit: prior civilizations cannot remain fully operational forever. Persist their history and consequences, not their live economies. Optional excavation allows recovery of things the player previously created. Do not require checking, repairing or revisiting every predecessor.

Permanent knowledge may grow, but the current civilization exposes only context-relevant active recipes and choices. Archived graphs can be serialized as snapshots or compact summaries with a searchable index; they are not part of the simulation tick. The active legacy budget limits concurrent modifiers and dependencies. Exact limits, archive fidelity and salvage rules remain open; do not implement them in the prototype. Storage and archive browsing will still grow with history, so bounded simulation does not mean literally constant total memory.

### 15.3 Invariants for future design

- No legacy layer is a mandatory recurring maintenance task.
- No indefinitely compounding passive bonuses from every previous civilization.
- No arbitrary loss of discovered knowledge on succession; knowing a recipe does not imply its ingredients are locally available.
- Recovery of an inherited artifact must not duplicate the same physical artifact across generations.
- Historical outcomes should reflect actual activities and accomplishments, rather than generic prestige currency alone.
- Decline should offer a meaningful timing and inheritance decision, not require intentionally sabotaging an otherwise enjoyable factory. The specific decline trigger is unresolved.

### 15.4 Prototype implications and boundary

The proof of concept implements only the local analogues: productive service, qualitative property extraction, selective inheritance, predecessor provenance, discovery flags and automation mastery. Stable IDs and deterministic transactions are useful future foundations. No civilization-level data structures, simulated populations, archaeological layers, legacy budgets, NG+ transitions or cross-era UI are required to pass v0.2.

### 15.5 Revision notes and implementation assumptions

This revision incorporates the accepted design directions. To reconcile them with the original v0.1 economy, the following are provisional implementation choices, not separately approved or playtested: four productive cycles per base affinity; one selected imprint per retirement; hybrid eligibility on one worker irrespective of role order; optional rather than mandatory smith testimony; a uniquely identified predecessor core instead of a fourth affinity; a runic furnace with survey coproduct at unchanged mana yield; and two automatic replacements within a 20-cycle autonomy window. Existing graph limits and baseline resource rates remain provisional. A reference playthrough is required before treating any timing or throughput target as feasible.

The repository has not been changed by this document revision. No implementation, market testing or formal title clearance is represented as completed.
