---
title: Mortifacture — Focused Proof of Concept
aliases:
  - Mortifacture GDD
tags:
  - gamedev/gdd
  - gamedev/prototype
  - genre/automation
  - genre/roguelite
version: "0.7"
status: accepted-direction-provisional-mechanics
project: mortifacture
platform: desktop-browser
trademark_status: preliminary-screening-only
---

# Mortifacture — Game Design Document v0.7

*Nothing has a final form.*

> [!abstract] High concept
> Design the productive lives of entities so that their acquired capabilities become the material for their successors. At civilization scale, cultivate the past to manufacture the future. Awaken as a lich in a dead world, master the cycle of life and death, restore yourself to life and oversee the rise of a new living civilization.

> [!important] Authority
> This document supersedes [[Mortifacture - Game Design Document v0.6]] and earlier versions for the prototype. The older documents are preserved as design history, not an implementation backlog. Accepted design decisions are separated from proposed implementation details. No simulation, playtesting, formal trademark clearance or commercial validation has occurred.

## 1. Core hypothesis

The player prepares a civilization to survive the consequences of its own development. At the entity scale, the player manufactures future capabilities through productive histories. At civilization scale, established production prepares for consequential developmental transitions, which can lead to advancement, stagnation or collapse. Accumulation is preparation rather than progress by itself.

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
| Five functional node types (binding service includes animation and qualified transformations) | Dedicated typed storage, multi-store priorities, general material routing, overflow disposal |
| Remains, structural material, mana, three imprints | Separate bone/marrow/ash, survey currency |
| Thermal and binding service, one runic hybrid | Smiths, interrogation, expeditions, relic installation |
| One artifact available at start | Random loot, procedural artifacts, extended tech tree |
| Predictable deterioration, selective retirement, qualitative successors and reincarnation | Fixed furnace maturation timer, mandatory linear furnace chain |
| Manual experiment followed by reusable policy | General scripting, repeated mastery grind, separate maintenance industry |
| Three authored scenarios with inherited starts, constraints and legacy objectives | Actual civilization generation, succession, archaeology, NG+ |
| Headless simulation then minimal playable graph | Combat, offline catch-up, multiplayer, sophisticated graph editor |

Do not reintroduce removed systems solely to fill time or manufacture scarcity.

## 3. Player loop

### Central progression loop (accepted)

| Phase | Player's decisions | Role of automation |
| --- | --- | --- |
| Preparation | Select a meaningful advancement, arrange compatible systems, cultivate lineages, allocate recovery capacity and reserves. | Execute mastered preparation policies. |
| Production | Manufacture the necessary physical and qualitative preconditions; choose how much capacity and resilience to commit. | Sustain established operations without repeated manual work. |
| Developmental transition | Deliberately initiate a new principle, configuration or transformation whose effects expose the civilization to risk. | Execute the chosen experiment and recovery policies, without independently initiating a new risky transition. |
| Resolution | Evaluate advancement, survival without breakthrough, or collapse; adapt or found a successor. | Resume safe production when a recovery path remains. |

The phases are conceptual functions of the existing economy, not separate minigames, mandatory timers, a linear technology ladder, or an independent challenge mode. Preparation and production can overlap. The player chooses what to pursue and when to commit. Advancement means demonstrating a qualitative capability or achieving the selected meaningful objective, not merely surviving a hazard or accumulating a stockpile.

A transition must expose genuine system dependencies or incompatibilities. Preparation reduces risk, but excess stockpiling alone must not universally eliminate the architectural trade-off. Test diminishing returns and opportunity costs before imposing arbitrary caps. A successful, fully mastered operation or previously solved objective can still be automated; do not force manual repetition to preserve the appearance of risk.

| Resolution | Meaning |
| --- | --- |
| Advancement | Intended breakthrough demonstrated and its consequences survived. |
| Stagnation / recovery | Civilization survives but the intended breakthrough is not demonstrated; its previous knowledge and remaining assets persist. |
| Collapse | All essential civilization recovery paths are simultaneously lost through actual system dynamics after a player-authorized exposure or after the civilization's deliberate protection-ending milestone; history qualifies under existing rules. The immortal lich remains able to establish a new civilization. |

Do not equate ordinary loss of an entity, an empty inventory, or failure of one specialized domain with civilization collapse. No artificial disaster trigger. Exact recovery-path representation, transition boundaries, risk preview and resolution predicates remain implementation contracts.

### Productive-capacity commitment (accepted)

The principal stake of a developmental transition is existing productive capability, not accumulated wealth. The player selects existing workers, specialized lineages and their assigned productive or recovery functions, and commits them to the attempted transformation. Committed capacity is temporarily unavailable to its former assignments; normal production and physical deterioration continue in the rest of the economy. Actual transformations can irreversibly consume a form or redistribute its property under the existing lifecycle rules. Resources fund experiments and absorb shortages but cannot universally substitute for absent operators, qualifications or compatible recovery paths. Learned principles are never put at risk.

Preparation is architectural: redundant workers, compatible specialization, independent recovery routes, preserved qualifications and reserves can mitigate distinct vulnerabilities. Each has an opportunity cost. A conservative commitment should be able to preserve an independent recovery path; a more aggressive commitment may expose every path in pursuit of a different or greater breakthrough. No universal commitment slider, imposed risk surcharge, mandatory sacrifice of a fixed fraction of workforce, or standalone infrastructure damage mechanic is accepted. Test the commitment through existing entity assignments and transformations first.

Valid failures impose bounded transient deterioration and may compound through actual replacement and production dependencies. Do not add direct fatal random rolls. Before the protection-ending milestone, ordinary autonomous operation remains subject to the recoverability invariant; only a consequential player-authorized commitment may compromise all essential recovery routes. After the milestone, ordinary operation may lose those routes through actual system dynamics. Neither exposure nor crossing the milestone automatically causes collapse. A preview should identify displaced functions, committed entities and resources, surviving recovery routes, and known reliability assumptions.

The player should generally be able to abort an active experiment and redirect surviving capacity to recovery. Abort releases remaining reversible commitments but does not undo spent resources, elapsed deterioration, completed retirement or transformation, or other already committed consequences. Abort is neither a free retry nor automatically a successful recovery; resolution follows the actual surviving architecture. Exact reservation semantics, release order, transition objectives, success probabilities and recovery predicates remain to be defined and tested.

### Entity-scale production loop

```mermaid
flowchart LR
    A[Remains source] --> B[Binding service]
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

The workforce sustains the present generation and manufactures its successors. Thermal service supplies mana; binding service creates and transforms physical forms. Productive work cultivates affinity but also accelerates predictable deterioration of the worker’s form. Retirement trades present capacity for transferable properties and recovered materials. Reincarnation changes specialization or renews an expiring form while preserving selected operational qualifications within one lineage. Interacting systems can overcome workforce losses and enable autonomous net growth.

Manual experimentation establishes a pathway; a reusable policy executes it thereafter. The graph routes entities through work, retirement, construction or reincarnation. Ordinary material flows are supporting constraints.

### Key choices

- Allocate labor between sustaining existing workers and producing replacements.
- Retain productive specialists or harvest them to distribute capabilities.
- Cultivate one affinity or both within the same worker.
- Preserve a lineage through reincarnation or sacrifice it for transferable materials; act before deterioration removes useful capacity.
- Choose an automated lifecycle suited to the current objective and constraints.

## 4. Minimal economy

### Entities and resources

- Remains: an effectively inexhaustible baseline recoverable stock over the intended campaign timescale, drawn from the dead world rather than generated by new biological life. Extraction throughput is finite; usable for animation, specialized energy conversion or structural recovery.
- Structural material: merged physical assembly material.
- Mana: energy and binding input.
- Thermal, binding and hybrid (runic) imprints: consumable properties, not research currency.
- Entity: unique physical-form ID, persistent lineage ID, assignment, two productive service counters, physical integrity or remaining form lifespan, at most one active inherited property, predecessor reference.
- Artifact: one starting investigation target; clues and discoveries are persistent, not a service job.

### Functional nodes

| Node | Job |
| --- | --- |
| Source | Supply remains and any provisional baseline mana allowance |
| Thermal service | Ordinary workers gather ambient mana; thermal specialists may also consume remains for mana. Successful operations earn thermal experience. |
| Binding service | Animate remains, reconstruct workers, construct qualified successors or perform eligible transformations; successful operations earn binding experience. |
| Retirement | Consume remains for material, or retire an entity for material and at most one eligible imprint |
| Successor construction | Execute specialist construction and reincarnation transactions; binding service supplies eligible labor. No separate transformation or maintenance node. |

Shared inventories and small entity queues suffice. Nodes route entities, not individual material units. No separate storage graph, general scripting or extra currencies. The immortal protagonist is always available as an animator, including at foundation and after loss of every animated worker. The player can manually animate a worker without an existing animated animator. This removes the need for a guaranteed starting animator or a special workforce-recovery mechanic. For the prototype, the protagonist is not a harvestable worker; manual animation pays the normal input costs and respects capacity. Automated binding requires an eligible assigned worker. The protagonist’s guaranteed basic animation capability does not grant all advanced operations or unlimited resources. A baseline accessible supply of raw resources is always available in the dead world, though usable inputs still require extraction and processing. Starting resources, baseline mana income and recovery from resource shortages remain fixture and balance requirements.

### Accepted capability contracts

| Affinity | Specialized capability | Purpose |
| --- | --- | --- |
| Thermal | Gather ambient mana (basic); inherited thermal property additionally enables destructive conversion of remains into mana | Sustain current production |
| Binding | Animate intact remains (basic); inherited binding property enables reconstruction from structural material without an intact body; qualified construction and transformations earn binding experience | Manufacture successors |
| Runic | Renew or change an entity’s specialization while preserving selected service experience and operational qualifications; optionally self-succeed in the same operation | Maintain and adapt lineages |

Basic ambient collection and animation are available to blank workers. Inherited properties and relevant demonstrated experience can qualify an entity for distinct advanced operations. Qualifications are qualitative rather than cumulative productivity bonuses; they must not become arbitrary grinding gates. Binding experience may arise from successful animation, reconstruction, specialized construction or qualified reincarnation, including operations that do not expand population. Do not award experience to idle, failed or redundant no-effect operations. Exact eligibility, input costs, outputs and experience rewards are provisional. Avoid artificial experience farming through repeated transformations. No free creation of bodies, material or mana through recycling.

### Reincarnation contract

| Rule | Retirement | Reincarnation |
| --- | --- | --- |
| Original physical form | Consumed | Consumed |
| Structural recovery | Yes | No |
| Transferable imprint | At most one eligible | None |
| Productive history | Not transferred as service counters | Selected experience and associated qualifications survive |
| Identity | Ancestry reference | Continuous lineage ID |
| Physical integrity | Old form consumed; successor begins as new form | Old form consumed; successor begins as new form |
| Specialization | New construction may use an extracted imprint | May change specialization using legitimate property inputs; one active property only |
| Replacement resources | Required for construction | Material and mana cost required |

A runic entity may enable direct transformation of an eligible target or its own succession (limited self-succession). Exactly one old physical form is consumed and one successor created. The catalyst, target and costs must be explicitly identified; no entity or property duplication. The one-active-property limit persists. Reincarnation cannot simultaneously extract the preserved history as an imprint. Ordinary retirement remains useful for distributing properties and recovering materials; reincarnation is for preserving history. Exact retained experience, property transitions, eligibility, catalyst use, costs and replacement ordering remain to be specified and tested. Preserve qualifications only when their retained experience legitimately qualifies; no free conversion of one affinity into another. Renewal of deteriorated forms and adaptation to new specializations give reincarnation intrinsic purpose. Reincarnation is one-for-one and does not directly increase population. Do not make it universally superior to retirement or a mere convenience shortcut.

## 5. Lifecycle and inheritance

- Productive work increments only the relevant service counter. Idle time, blocked work and unassigned time give no experience.
- One entity can work at most once per cycle, including binding transactions; a self-succession cannot double-count operator and target work.
- Base affinity eligibility depends on relevant service; hybrid requires both types of service on the same entity. Order is irrelevant in this prototype.
- Retirement is exclusive: base material recovery plus at most one chosen eligible imprint. Unchosen potential is lost. Failed eligibility checks do not consume the entity.
- The exact thresholds, yield and service costs are tunable; do not treat v0.2 values as binding.
- An inherited property changes the successor's functional capabilities. It is not a universal stat upgrade.
- One active property per constructed entity. An imprint is consumed upon use; no duplication, no implicit return on retirement. Track ancestry.
- Two working histories should lead to meaningfully different possible successors, even for identical starting assets. Preserve the accepted two base affinities and one hybrid only.
- Knowledge survives consumption of its original host.
- Do not require an arbitrary machine-service timer merely to qualify for a predetermined successor recipe.

### Physical deterioration (accepted)

The lich is immortal; animated physical forms are not. All animated forms deteriorate slowly with elapsed simulation time, and successful productive work accelerates deterioration. Both processes are predictable and deterministic. Deterioration is distinct from experience: idle entities can deteriorate but cannot earn service experience. A form that reaches its exhaustion threshold can no longer remain productive. The exact terminal disposition (loss or nonproductive recoverable remains), degradation of recoverable properties, and operation ordering at the threshold are provisional and must be explicit in the simulation contract.

Players choose when to continue working, retire, or reincarnate an entity before its form is exhausted. Lifecycle policies must manage these decisions automatically after mastery. No repair orders, maintenance resource, random breakdowns or separate maintenance industry. A worker’s useful lifespan is not tied to a human lifespan; narrative chronology can span centuries or millennia and is independent of real-time tick pacing.

### Throughput-limited growth (accepted)

The economy should progress from dependency (losses exceed automated creation), to equilibrium, to autonomous expansion (creation exceeds losses). Thermal conversion increases energy options; binding enables new forms and replacements; runic reincarnation preserves existing productive qualifications through deterioration. None is mandatory for every objective. Growth is constrained by recovery throughput, mana, labor allocation, material inputs and deterioration; not an arbitrary universal population ceiling. Scenario-specific workforce/slot constraints remain valid, as does a technical cap for performance, provided neither substitutes for economic balance. Baseline raw deposits are effectively inexhaustible but their recovery rates are finite.

Population accounting: net change = newly created entities minus permanent removals. A reincarnation that replaces exactly one form is net zero; retirement with a separately constructed replacement counts one removal and one creation. Record autonomous births, retirements, terminal losses, reincarnations, manual actions, resource drift and productive availability. Reincarnation prevents loss of a lineage only if a legal replacement transaction completes; do not count it as a birth or double-count avoided loss. Verify sustainable growth under bounded supply rather than assume indefinite exponential expansion.

### Choice-dependent asymmetric operational reliability (accepted direction; experimental variant)

Productive execution may fail. Individual experience, civilizational commitment and compatibility between systems can improve the reliability of some operations while reducing the reliability of others. The primary design goal is architectural compatibility rather than a universal success-rate upgrade. Indiscriminate equal investment should be capable of producing statistically unviable strategies; deliberately complementary mixed architectures must remain possible. This is a hypothesis to test, not a mandated penalty or guaranteed outcome for every mixed strategy.

Valid failed attempts may consume normal specified inputs and labor, award no successful-service experience and temporarily increase physical deterioration or instability. The added deterioration rate naturally returns to baseline; ordinary failures must not impose a permanent elevated rate or immediately destroy the target solely because of a failed roll. Baseline natural and productive wear still exist, and loss of individual physical forms is possible. Exact duration, severity, accumulation, recovery and affected operations are provisional. Invalid or blocked commands do not consume assets or advance random state.

### Protected recovery and player-initiated risk (accepted)

Protect the civilization's ability to recover, not arbitrary minimum quantities of mana, materials, workers or a new stability currency. Automated policies may slow or suspend unsafe activity, reserve resources, replace essential capacity and permit temporary instability to dissipate. The protection must remain effective despite natural deterioration: merely pausing risky operations does not prove recoverability.

The hard-floor concept is expressed as a joint recovery invariant. Individual essential functions may reach their operational minima; irreversible civilization collapse requires all essential recovery paths to be unavailable simultaneously. Before the protection-ending milestone, ordinary autonomous production, including unlucky sequences of failures, must not cross that joint boundary without a consequential player decision. After the milestone, the earlier decision to relinquish protection is sufficient authorization for subsequent autonomous risk. A deliberately initiated developmental transition may compromise the normally protected paths; subsequent systemic consequences can resolve without further clicks. No random global extinction roll or scripted collapse. The lich's guaranteed manual bootstrap is a foundation for a new civilization, not proof the former civilization still survives.

Recovery paths should derive from existing resources, entities, capabilities and policies. Define them precisely before implementing collapse; do not simply clamp a hidden stability statistic or hand out resources to satisfy the invariant. Where possible, provide a constructive protected path under the normal economy. If the invariant is infeasible with a proposed policy or fixture, expose the limitation rather than claiming guaranteed autonomy. Knowledge and mastery are permanent; discovery and baseline recovery must not be rare-roll gated.

### Expiration of the recovery guarantee (accepted)

The recovery guarantee applies during foundation and protected development, not throughout the civilization's entire existence. A deliberately chosen qualitative developmental milestone irreversibly ends the guarantee for that civilization and makes otherwise inaccessible advancement possible. The player may remain in the protected state indefinitely; population, stockpiles, elapsed time or autonomous operation alone must not trigger expiration. The milestone must represent a meaningful change in developmental state, not an arbitrary numerical gate or a switch that merely removes a safety net.

Disclose the loss of protection and the available advancement before the player commits. The existing conservative operations, resources, qualifications, knowledge and voluntary recovery policies remain available wherever their ordinary requirements are met. Expiration removes the mandatory invariant that ordinary automation preserve at least one executable recovery path. It does not cause a disaster, directly damage entities, impose a new penalty or guarantee eventual extinction. A resilient advanced civilization may remain indefinitely sustainable, but collapse can now result from ordinary systemic consequences without further player intervention.

The guarantee cannot be restored within the same civilization by reversing a configuration, regressing, aborting a subsequent experiment or loading normal persisted state. A newly founded civilization begins in the protected phase, subject to the existing legal foundation and recovery contracts. This scope follows the agreed civilization-specific irreversibility; exact foundation eligibility and succession implementation remain open. The qualitative milestone and its broad advancement reward are established below. Its adoption boundary is established below; precise prerequisites and post-milestone policy controls remain unspecified.

### Genesis Threshold (accepted campaign direction; working name)

The Genesis Threshold is the deliberate adoption of demonstrated self-reproducing biological life as the foundation of the current civilization. Establishing the first self-reproducing living lineage is its prerequisite, not the irreversible crossing itself. The player deliberately pursues genuine biological reproduction, moving beyond the manufacture and renewal of individual animated forms. The primary reward is population-level adaptive inheritance: natural reproduction provides the economic foundation while heritable variation and adaptation under player-shaped conditions create qualitative capabilities unavailable through existing undead construction alone. The player may retain an exclusively undead civilization indefinitely without crossing the threshold.

Existing undead infrastructure, lineages, mastery and conservative operations need not be discarded. They can remain a recovery strategy where their ordinary requirements are met, but their upkeep and productive capacity compete with living systems. Mandatory recovery protection expires irreversibly at adoption, not at discovery, attempted creation or initial successful demonstration; no automatic destruction, forced extinction or guaranteed loss of existing infrastructure follows. The loss of protection is disclosed before the player commits.

Discovery and demonstration of biological reproduction may occur within protected development. Successful demonstration establishes eligibility to adopt, but does not itself expire the guarantee. Failed attempts do not permanently expire protection; explicitly exposed experiments may still incur their authorized risks under the existing transition rules. Adoption requires a distinct informed player decision after feasibility has been demonstrated. It commits the civilization to biological development as its foundation and opens the subsequent developmental possibilities. The adoption event must have actual mechanical meaning, not merely toggle a guard. Waiting, ordinary automation and mere discovery cannot authorize adoption. No mandatory elimination of undead infrastructure, numeric population threshold or compulsory ratio of living to undead is specified.

### Population-level adaptive inheritance (accepted campaign direction)

Undead development relies on directed manufacture, productive histories, selective property transfer and constructed successors. Biological development introduces self-propagating populations whose heritable characteristics can change across generations in response to environmental conditions, variation and selection. The player shifts from directing individual forms toward shaping the conditions of population development. Adaptation is a population-level process across generations, not a promise that organisms acquire useful traits on demand. Natural reproduction supports the economy; adaptive inheritance is the primary qualitative progression reward.

Living systems trade precision and predictability for new developmental possibilities and dependencies. Undead systems retain value through directed production, precision and dependable operations; a mixed living/undead architecture may be viable or advantageous under particular conditions. No universal superiority of either model is assumed. The protection guarantee expires at deliberate adoption as specified above, not merely because a living population exists.

Biological progression must preserve preparation, production, deliberate transition and resolution. Established reproductive processes may operate automatically; unsolved developmental opportunities require meaningful changes in conditions, population composition or system interactions. Waiting alone must not guarantee discovery of every capability. Do not require manual intervention for every generation or repeat mastery demonstrations. Outcomes and constraints must be sufficiently legible for deliberate preparation; adaptation should not be a disguised random upgrade lottery.

Natural reproduction, generational inheritance and adaptive inheritance are priorities. Metabolic dependencies, growth/aging, regenerative production and ecological cooperation are candidate supporting directions, not yet specified systems. No full genetics or ecosystem simulation is accepted. The exact criterion for self-reproduction, demonstration requirements, mechanical conditions for adoption, mixed-system dependencies, and subsequent protagonist restoration remain open. This milestone is campaign scope, not a requirement to add biological simulation to the five-node PoC. A future headless proxy may isolate the protection-state contract but cannot validate biological advancement itself.

### Living and undead systems: conditional complementarity and economic competition (accepted campaign direction)

Living and undead systems retain distinct productive and developmental advantages. Neither is required to replace the other on a fixed progression schedule, nor must every civilization maintain both in a prescribed proportion. Their complementarity depends on actual capabilities, inputs, outputs, conditions and available productive capacity. Where one system supplies something the other needs or cannot efficiently produce, integration may expand viable developmental opportunities. Where they draw on the same scarce resources, labor or infrastructure, investment in one has an opportunity cost for the other.

Undead precision, directed construction and dependable operations remain useful after Genesis; biological reproduction and population-level adaptive inheritance provide distinct opportunities. A mixed architecture can benefit from complementary functions or independent recovery routes, but integration may also create dependencies, bottlenecks and exposure to correlated failure. Do not assume that redundancy follows merely from having both systems. A recovery route must remain executable under its actual conditions.

Support focused and deliberately complementary approaches where their dependencies permit. Do not force universal replacement, mandatory mutual dependence, a fixed living/undead ratio, an artificial hybrid bonus or a blanket mixing penalty. Comparative viability and strategic diversity are hypotheses to test, not guaranteed outcomes. Exact exchanges, shared inputs, incompatibilities and developmental examples remain unspecified. Campaign biology stays outside the five-node PoC.

### Recoverability through conservative operation (accepted)

A viable civilization-level recovery path is a repeatable, legally executable route that retains or regenerates access to usable raw inputs, energy and workforce reproduction before remaining capacity expires. These functions are evaluated jointly through the actual resource and entity dependencies, not as separate arbitrary minimum statistics. Losing a specialist or advanced capability may cause regression without collapse. The immortal protagonist's ability to start over does not count as autonomous preservation of the existing civilization.

Basic conservative operations have dependable outcomes when their inputs, eligible operators, time and integrity requirements are satisfied. They consume ordinary resources, productive time and form integrity; no free grants or immortal reserve workers. Conservative execution is slower and/or less resource-efficient than suitable ambitious operation, and is limited to basic recovery rather than unsolved advanced transformations. These differences are provisional implementation parameters, not extra resource types or a separate maintenance system. The protected route must remain executable under all permitted ordinary failure sequences, including the deterioration that occurs while waiting for resources or replacement.

While protection is active, ordinary automation must evaluate commitments against a constructive recovery witness (a feasible sequence or invariant of existing operations), reserve only what it actually requires, and reject or redirect actions that would eliminate the last viable route. A player-authorized developmental commitment can deliberately compromise that witness. A policy or fixture lacking a proven recovery path must not be represented as protected. After protection expires, the witness remains useful for assessing recovery and designing voluntary conservative policies, but is no longer a mandatory admission guard. No probability greater than zero alone proves a guaranteed recovery path; arbitrarily long strings of failures must be addressed through dependable operations and scheduling.

Conservative operation can preserve existence without acquiring new qualitative capabilities. Do not use its limitations to force repeated manual work on mastered pathways. Exact conservative recipes, duration, resource and integrity costs, witness conditions and admission rules must be established in the headless experiment. Test a conservative basic reproduction cycle first, then evaluate one existing transformation as a developmental transition.

Probabilities and their causes should be visible. Persist seeded randomness, log attempts, temporary failure effects, recovery and blocked operations separately. Test viable focused and deliberately complementary approaches, not merely their expected output. Distinguish architecture-driven inability to advance from civilization extinction.

The deterministic baseline and earlier optional stochastic variant remain available as historical experimental controls. The latter's direct fatal reincarnation roll, fixed commitment vector and manual deterministic bypass are not final design: the fatal roll conflicts with the accepted recoverability direction and requires replacement in the next experiment. No new currency or disaster system.

### Discovery and automation

The starting artifact describes an achievable target and clues about the missing capabilities. Deterministic experimentation reveals exact requirements. Invalid discovery attempts communicate what is missing without destroying the asset; distinguish this from a valid stochastic production attempt. After discovery, requirements are transparent.

One manual demonstration of the complete relevant lifecycle unlocks the reusable pathway. Basic automation remains available immediately. No repeated proof, extra research currency or RNG-gated discovery; optional operational risk is a separate experimental variant. Policies use fixed paths, service and integrity thresholds, explicit retirement/reincarnation choice, replacement guard, and destination; no scripting language. Allow pause, edit, copy and override.

A policy should keep useful workers active unless its transition conditions are met or exhaustion prevents work. It must consider remaining integrity and reserve inputs/slots for legal succession; a replacement guard cannot indefinitely prevent physical deterioration. A hybrid cultivation policy transfers the worker between thermal and binding service and retires when both requirements are fulfilled and its guards permit. A validated reincarnation policy may instead transform an eligible entity, with atomic consumption and replacement. Preview what is lost, recovered, and inherited.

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

### Player-selected primary objective

The player chooses an objective available under the selected scenario. Suggested initial objective contracts (exact thresholds and windows provisional):

| Objective | Demonstrated outcome |
| --- | --- |
| Expansion | Autonomous positive net workforce growth after accounting for deterioration and retirement, without manual animation during the test window |
| Conservation | Maintain a productive workforce using recovered materials and reconstruction despite constrained remains throughput |
| Continuity | Preserve selected operational qualifications through successive physical forms and use them productively |

Players may achieve an objective through any legal strategy; they are not required to discover every affinity or demonstrate every pathway. Each offered objective must be reachable under its advertised conditions. Additional meaningful accomplishments may be recognized as such; persistent historical evaluation and legacy rewards are deferred. The three authored configurations provide contrasting starts; fixture design must state which objectives are offered and why. A common comparison target can be used by developers without imposing it on all players.

### Developer validation

Independently demonstrate each base affinity and hybrid, ambient collection and destructive thermal conversion, binding reconstruction, useful operational qualifications, nonduplicative specialization-changing reincarnation, deterioration, and guarded automated succession. Verify at least two repeatable autonomous transitions, plus dependency, equilibrium and positive net growth under suitable conditions. Test every offered scenario/objective combination and alternative viable policies. The short repeatability test is not proof of steady-state sustainability; record inventory drift, workforce losses and manual intervention over longer windows.

Target 10–20 minutes for the initial playable configuration subject to tuning; narrative time is independent and may span much longer periods.

### Comparative experiment

| Variant | Mechanic |
| --- | --- |
| A — fixed recipe | Equivalent imprints produced from materials and time without producer history |
| B — lifecycle | Service and selective retirement determine recovered property |
| C — inheritance | Service history additionally changes successor capability |

Implement variants as configurable rules within the same simulation rather than separate games. Share interface, scenario and approximately comparable costs. Compare decisions and perceived enjoyment, not simply completion rates. Collect voluntary experimentation, explanation of choices, retirement timing, policy changes, blocked time, manual actions and replay interest. Do not equate novelty of a theme with a successful mechanic.

A and B should not differ only in presentation; C should offer qualitatively different plans. If B and C fail to improve decisions or enjoyment, reconsider the design before adding content. Small exploratory playtests cannot establish market demand.

## 8. Technical contracts and tests

Implementation remains headless first, rendering second. Use deterministic integer cycles (10 seconds as a provisional pacing value), stable IDs, queued commands, atomic transactions and explicit next-cycle availability. Define a versioned scenario fixture and legal reference schedule before tuning. Persist state, queues, mastery, provenance, and scheduling state; no offline progression.

Before implementing affected mechanics, specify:

- Full initial inventory, entity slots, graph edges and source phases for each scenario.
- Exact service inputs/outputs, protagonist animation action, qualification thresholds, binding transformations, thermal conversion and reincarnation costs; confirm conservation and legal nonduplicative transfer.
- Total action order for manual commands, replacement reservations, reassignment, retirement, binding transactions, work and deterioration; specify terminal-form disposition, outputs and save/load.
- Mastery awarded once at committed successful manual retirement with output acceptance guaranteed; document the precise manual demonstration requirement.
- Atomic reservations of assets, inventory and replacement; rejected transactions leave assets unchanged, while valid stochastic failures commit only their explicit costs and consequences.
- Distinct mechanical versus comparison-variant behavior; objective predicates and population-accounting rules.

### Required deterministic test matrix and new transition contracts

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
| T23 | Binding experience earned only for successful qualifying creation or transformation; failed/no-effect operations earn none |
| T24 | Reincarnation consumes one old form, preserves only authorized history/qualifications, produces no retirement materials/imprint and creates one successor with legal specialization |
| T25 | Self-succession and competing reincarnation/retirement commands cannot duplicate entities or property |
| T26 | Initial inherited access/mastery respects scenario fixtures; no mandatory repeated discovery or reroll |
| T27 | In every scenario, the protagonist can manually animate without an existing worker, including after workforce loss, given sufficient inputs and capacity; both services and all capabilities remain reachable |
| T28 | Idle forms deteriorate predictably; productive work accelerates deterioration; neither idle decay nor blocked work awards experience |
| T29 | Terminal forms cannot work; boundary ordering, retirement outputs and queued succession are deterministic |
| T30 | Integrity-aware policies retire or reincarnate eligible forms without repair orders or manual repetition |
| T31 | Ordinary thermal work cannot consume remains; thermal specialists can; resource use and experience are atomic |
| T32 | Preserved operational qualifications remain useful after legal reincarnation; no property or experience duplication |
| T33 | Population accounting distinguishes creation, removal and one-for-one reincarnation without double counting |
| T34 | Reference scenarios demonstrate dependency, equilibrium and autonomous net growth under suitable supply and policies; measure stock drift |
| T35 | Throughput limits bound feasible growth; technical caps do not substitute for economic constraints |
| T36 | Every offered primary objective has a legal completion path without mandatory unrelated affinity demonstrations; additional accomplishments do not override the chosen objective |
| T37 | Valid operational failure applies bounded temporary extra deterioration that returns to baseline; no successful-service experience or immediate fatal-roll destruction |
| T38 | Rejected operations do not advance PRNG or consume assets; save/load preserves risk and recovery state |
| T39 | Protected ordinary autonomous operation preserves a defined recovery path even under worst-case permitted failure sequences; prove the invariant, not just sampled survival |
| T40 | Before the milestone, only a consequential player-authorized transition can expose all recovery paths; automation cannot authorize expiration or exposure |
| T41 | Legal player-initiated transition can resolve as advancement, survival without breakthrough, or collapse through actual mechanics; surviving alone is not mastery |
| T42 | Preparation strategies change transition viability through real dependencies and opportunity costs; excess waiting alone does not universally remove risk |
| T43 | A mastered successful pathway remains automatable without repeated discretionary transition authorization; knowledge survives civilizational collapse |
| T44 | Committed productive capacity cannot simultaneously perform its former work; uncommitted capacity continues under ordinary rules; preview accurately identifies displaced functions |
| T45 | Abort releases surviving reversible commitments without restoring spent inputs, elapsed wear or already transformed assets; actual recoverability determines resolution |
| T46 | Conservative basic recovery has dependable valid outcomes, pays ordinary costs and wear, and can regenerate essential functions repeatedly without protagonist intervention or protected entity integrity |
| T47 | Protected recovery admission/guard uses an executable witness that accounts for input availability, eligible operators, timing and deterioration; loss of advanced capability alone does not imply collapse |
| T48 | After demonstrated self-reproducing biological life, explicit informed adoption as the civilization's foundation crosses the Genesis Threshold and expires protection; discovery, failed attempts, successful demonstration alone, waiting, accumulation and ordinary automation cannot trigger expiration; adoption grants meaningful developmental access to population-level adaptive inheritance |
| T49 | Expiration persists through regression, abort and save/load within the civilization; conservative operations and mastery remain available; no direct damage or forced collapse occurs on expiration |
| T50 | After expiration, ordinary operation can cause collapse through actual loss of recovery paths without further player authorization; demonstrate also a sustainable advanced policy, not inevitable extinction; legal new foundation may regain protection |
| T51 | Campaign living/undead comparison demonstrates conditional complementarity and real economic competition through actual dependencies and opportunity costs; evaluate focused and complementary architectures without arbitrary composition bonuses, penalties or mandatory ratios; distinguish independent recovery paths from shared bottlenecks |

Strategic diversity is a playtest/design gate, not something guaranteed by passing deterministic unit tests.

## 9. Long-term design — persistent-world lifecycle automation roguelite

### Narrative premise and campaign goal

The protagonist belonged to the original living civilization. Facing its collapse, he resorted to lichdom to survive. He awakens alone in a biologically dead world, surrounded by the remains of the first civilization and its ecosystem. No surviving biological population or spontaneous return of life is assumed.

The protagonist’s immortality permits experimentation over decades, centuries or millennia. Narrative chronology is independent of real-time simulation pacing. The stock of dead matter is vast relative to what one lich can exploit within the intended playable timescale. Baseline raw material access never runs out over the intended playable timescale; scarcity arises from extraction capacity, processing, competing uses and local constraints, not from exhausting the entire world. This is an abstraction of recovering existing deposits, not resurrection of the original ecosystem. The immortal lich can always perform basic animation; this does not imply free resources or unlimited throughput.

His goal is to become alive again and oversee the rise of a new living civilization: a restoration of what was lost, not a literal restoration of every original individual or an undoing of history. Experiments in animation, inheritance, reproduction and continuity teach him to manipulate the cycle of life and death. Subsequent early civilizations consist of animated entities, not unexplained biological populations. Genuine life must be created or restored through his discoveries. Establishing the first self-reproducing living lineage makes the Genesis Threshold available; deliberate adoption of biological reproduction as the civilization's foundation ends mandatory recovery protection and enables further biological development. The eventual restoration of the lich and establishment of a new living civilization remain the campaign destination; exact later ordering and mechanical criteria remain to be developed. No biological simulation is required in the PoC.

> [!important] The world does not reset. Civilization does.
> Every civilization is an experiment in the same continuous world history. Its contribution may shape later civilizations. Operational complexity is temporary; history is permanent.

### Nested progression

| Loop | Start | Development | End |
| --- | --- | --- | --- |
| Civilization | Player chooses a meaningful objective and foundation | Experiment, establish capabilities, demonstrate intended outcomes | Harvest or retire the civilization; qualify its contribution |
| Campaign | Lichdom and awakening | Multiple experimental civilizations, system mastery, historical inheritance | Restoration of life and rise of a new living civilization |
| NG+ | A later collapse and renewed lichdom in the same world | New opportunities conditioned on historical accomplishments and mastered systems | Another route toward restoration |

The eventual collapse that enables NG+ does not negate the previous campaign's accomplishment. Restoring life does not guarantee that civilization will last forever. NG+ is a later historical chapter, not an erasure or independent world. Exact cause, timing and transition conditions remain open. Civilization succession within a campaign is not itself NG+.

### Civilization success and historical qualification

The player chooses a meaningful objective. Civilizations are defined by demonstrated accomplishments, not rigid classes or a collection checklist.

Success is evaluated against the player-selected primary objective; additional meaningful accomplishments may qualify independently for historical recognition. Success requires:
- Intent: a selected, meaningful capability or experimental objective.
- Demonstration: the civilization actually achieves the intended outcome under its constraints.
- Legacy: the outcome yields a contribution that can meaningfully influence future civilizations.

Generational autonomy is a valid objective and an appropriate test for capabilities that claim to be autonomous, but not a universal success requirement. An experimental breakthrough can succeed even without a large, self-sustaining economy.

| Classification | Criterion | Historical consequence |
| --- | --- | --- |
| Abortive settlement | Below the meaningful contribution threshold | No entry in the persistent civilization record or legacy reward |
| Historically significant failure | Does not fulfill selected objective, but makes a qualifying contribution | Limited, attributable experimental legacy; no reward for simply failing |
| Successful civilization | Achieves chosen objective and meaningful legacy | Qualifies for system access and/or relevant historical inheritance |
| Restored living civilization | Achieves the campaign's life-restoration objective | Campaign completion and potential later NG+ |

Historical qualification is distinct from success. A qualifying failure may contribute incomplete experiments or genuine discoveries; elapsed time, ordinary production and repetitive trivial accomplishments do not independently qualify. Repeating an identical accomplishment does not grant unlimited permanent advantages. The exact contribution threshold and treatment of knowledge from aborted runs remain unresolved. Do not implement an arbitrary minimum run duration or farmable failure reward.

### Contextual system access (accepted)

Successful civilizations demonstrate principles that make qualitative game systems eligible for future use, including NG+. These should introduce operations and strategies rather than passive percentage bonuses. System unlocks derive from achievements, not fixed civilization type labels; different civilizations may establish different expressions of the same principle.

Knowledge and mastery remain permanently known. Access eligibility persists after success, but operational use requires the appropriate infrastructure, resources and conditions in the current civilization. This is contextual access, not universal free access or an arbitrary randomized loadout. An eligible system can be deliberately pursued; current constraints determine the path and cost, not luck.

| Layer | Persistence and limits |
| --- | --- |
| Chronicle | Summarized significant history; no active simulation of archived civilizations |
| Knowledge and mastery | Permanent learned principles and validated automation paths |
| Eligible systems | Qualitative operations unlocked by successful accomplishments; not automatically active |
| Operational systems | Require viable current infrastructure and conditions |
| Policy templates | Reusable when prerequisites are available; not free infrastructure |
| Active inheritance | Bounded selected physical capabilities and artifacts |
| Archaeological remnants | Finite, directed, recoverable legacies; not recurring maintenance |

A predecessor's historical existence remains after recoverable resources are exhausted. Archived civilizations never require routine attention. Capacity limits, archive summaries and relevance filtering remain future design decisions. Physical inheritance limits do not erase learned knowledge.

### Replayability beyond civilization types

Historical consequences, contextual access and combinations of mastered systems should create strategic diversity beyond collecting one achievement per civilization type. Players may pursue different objectives, develop different lineages, and apply familiar principles in unfamiliar combinations. A system should offer new decisions through interaction with others, not merely a new progress bar.

Alternative routes to restoring life are a proposed direction: the player need not exhaust every eligible system to finish a campaign, and NG+ should permit different approaches. No fixed list of civilization types, additional mechanics or specific resurrection recipes are committed here. Validate that interactions are meaningful before expanding the system pool. A finite game cannot promise infinite novelty; completion by a highly experienced player is acceptable.

### Directed uncertainty and historical causality

- Player selects intended specialization, allowable inheritance and a meaningful legacy objective before foundation. Inherited starting capabilities and mastery bypass solved foundational steps when prerequisites permit.
- Past accomplishments determine much of the available legacy and recovery content.
- Visible structural constraints (workforce capacity, binding cost, extraction throughput, remains or mana supply) change relative opportunity costs. Contextual variation is secondary to historical and player-directed variation; procedural randomization is deferred unless deterministic diversity proves inadequate.
- An offered objective has a viable route under its starting conditions; no rare mandatory unlocks, reroll-dependent progression or luck-gated discovery; operational reliability may vary under the experimental variant.
- Guarantee reachability, not effortless completion. Validate any future generated foundation before exposing it and offer multiple viable approaches.
- Vary the route and strategic architecture, not merely waiting time.
- Recover desired technology through cultivating and directing historical legacies, not repeated random drops.
- Carry mastery and policy templates forward; skip solved manual openings wherever prerequisites permit.
- Do not offer repeated identical runs as a substitute for new strategic decisions.

The player should cultivate their future, not reroll for it.

### Developmental filters (accepted; Great Filter-inspired)

Every major developmental breakthrough should expand what a civilization can accomplish while potentially exposing limitations that its previous architecture could not encounter or overcome. This is a game-design principle inspired by the Great Filter hypothesis, not a claim that real civilizations follow a known sequence of filters.

- A filter arises from actual dependencies, constraints, or incompatibilities of the current system. It is not a scripted catastrophe, hidden population trigger, random extinction roll, arbitrary resource threshold, or recurring maintenance task.
- Failure may mean stagnation, declining capability, or collapse where the actual system dynamics warrant it. Extinction is neither mandatory nor the default outcome of reaching a milestone.
- A civilization that has achieved sustainable operation may continue under unchanged conditions; in stochastic operation evaluate survival and capability retention distributions rather than guarantee indefinite survival. Do not invalidate successful automation to manufacture player activity.
- Automate execution of mastered operations and reusable policies; the player chooses new objectives and investigates new principles or configurations. Ordinary accumulation or the passage of time alone must not guarantee new qualitative breakthroughs or campaign completion.
- A filter can be overcome by adapting the current civilization or by founding a new one when its architecture makes succession preferable. No forced reset, fixed universal stage sequence, or compulsory civilization-type checklist.
- Historically significant failures may yield attributable experimental knowledge or legacies under the existing qualification rules. Failure itself is not a farmable reward.

The first prototype test is already present: physical deterioration, replacement throughput and continuity of specialized lineages. A stable basic workforce is a legitimate accomplishment; more workers and mana alone should not automatically demonstrate a novel lifecycle capability. Verify that autonomous operation can remain viable while a meaningful unsolved objective requires a different configuration or a new demonstrated principle. Once a path is mastered, do not force manual repetition. A mastered policy may legitimately achieve a selected objective; distinguish this from unattended progression through unknown campaign breakthroughs.

Specific later filters, their developmental order (if any), and the original civilization's collapse remain open. Do not introduce additional disaster, stage, or civilization simulation systems into the PoC.

### Succession timing

Voluntary civilization succession with diminishing additional legacy opportunities remains the accepted direction: a civilization may operate indefinitely, but stockpiling alone adds little historical value. No forced countdown or random catastrophe in the experimental-civilization loop. The separate narrative collapse enabling NG+ follows a completed living civilization; its cause and timing remain undecided.

### Explicitly outside the prototype

Civilization qualification, system-access metaprogression, the Genesis Threshold and restoration of biological life, campaign ending, chronicle persistence across runs, procedural foundation generation, directed excavation, civilization simulation and NG+ are deferred. The PoC still tests only the five-node workshop and three authored configurations.

## 10. Risks and implementation gate

- **Reskinned timer:** if history only establishes eligibility after fixed time, lifecycle gameplay may not differ from crafting.
- **Linear inheritance:** if every lineage ends at the same mandatory recipe, specialization is illusory.
- **Dominant policy:** if early retirement, reincarnation, or ignoring deterioration until exhaustion always wins, there is no useful lifecycle choice.
- **Balance and contracts:** accepted thermal conversion, binding transformations, qualified reincarnation and predictable deterioration require concrete rates, costs, eligibility, terminal behavior and deterministic ordering. Prevent resource softlocks, exploitative experience farming and uncontrolled replication. The permanent protagonist resolves the missing-animator dependency.
- **Scarcity:** if source limits mostly cause waiting, tune rather than adding resource layers.
- **Unattended completion:** distinguish autonomous execution of a solved objective from discovery of a new principle. Test meaningful qualitative limits, not arbitrary interruptions of successful production.
- **Repeated runs:** if constraints only change speed, or system unlocks form a checklist, future roguelite generation will not help. Test strategic interaction before expanding system access.
- **Complexity:** more history must not increase compulsory operational obligations.
- **Market and title:** originality, consumer demand and formal trademark clearance remain unvalidated.

Resolve these first in the headless simulation. No new features until the focused PoC establishes meaningful decisions and enjoyable automation.

See [[Development Plan]] and [[Design Review v0.7]]. The v0.2 review is retained for historical context; old recipe-specific findings and test IDs are not current requirements.

## Accepted opening direction — owner playtest revision

The lich's essence initially awakens anchored within a phylactery. The player is the initial productive entity, not an inherited worker. Personal gathering of ambient mana and manipulation of nearby remains precede the paid manufacture of a physical vessel and animation of the first other entity. The pre-civilization zero-worker state is not collapse. Immortality belongs to essence; the exact durability of its vessel remains undecided (the opening prototype uses a non-deteriorating lich vessel). Normal active play runs continuously, without player pause or manual stepping. Introduce mechanics progressively through successful actions, before their recurring automation; avoid the experimental scenario dashboard as the default opening. The original authored fixtures remain comparative laboratory starts. Concrete opening costs, source handoff cadence, reliability parameters and pacing are provisional and documented in [Awakening Definition of Done](Awakening%20Definition%20of%20Done.md).
