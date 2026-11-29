# Mortifacture — implementation instructions

Read [GDD v0.6](docs/Mortifacture%20-%20Game%20Design%20Document%20v0.6.md), [development plan](docs/Development%20Plan.md), and [design review v0.6](docs/Design%20Review%20v0.6.md). Earlier versions are historical only.

## Scope and accepted mechanics

- Five functional nodes; shared inventories; thermal and binding services, one runic hybrid, one starting artifact. No separate material logistics, ash, marrow/bone split, survey currency, expeditions or archival service.
- Ordinary thermal work gathers ambient mana; inherited thermal property additionally converts remains into mana. Basic binding animates intact remains; qualified binding operations include reconstruction, specialist construction and transformation.
- Productive successful operations alone earn relevant experience. Operational qualifications enable distinct operations, not cumulative stat bonuses. Prevent no-effect experience farming.
- Forms deteriorate predictably with elapsed time and faster through successful work. Immortal protagonist does not deteriorate; always available for normal-cost manual animation even with zero workers. No repair orders, random breakdowns or maintenance industry.
- Retirement is elective and exclusive; reincarnation consumes an old form, creates one successor, preserves selected experience and lineage and may change specialization with legitimate property inputs. No simultaneous retirement outputs or duplication; one active inherited property.
- Manual demonstration once before pathway automation; integrity-aware guards; preserve deterministic baseline and optional seeded operational reliability variant. Basic processing available immediately; no repeated mastery grind.
- Throughput-limited growth: new entities minus permanent removals; reincarnation net zero. Technical/structural caps do not replace economic balancing. Track resource drift and autonomous growth separately from stockpile-funded repeatability.
- Three authored configurations, visible constraints, inherited starts and player-selected objectives. Every offered objective reachable; no mandatory unrelated pathway demonstrations, randomization or rerolls.
- Baseline raw deposits do not exhaust on the playable timescale; finite extraction and processed inputs constrain activity. Narrative chronology is independent of ticks.
- Civilization qualification, historical legacies, contextual system unlocks, biological life, campaign ending, procedural generation and NG+ are deferred. No combat, offline catch-up, multiplayer or extra research systems.

## Developmental filters and genre subversion

- Great Filter-inspired progression: successful systems can expose new architecture-dependent limitations; stagnation or collapse must follow actual mechanics, not random or scripted extinction.
- Preserve stable autonomy under unchanged conditions. Automate mastered execution, not automatic discovery of new principles. Population and stockpiles alone do not establish new capabilities.
- Let the player adapt or voluntarily succeed a civilization. No mandatory stage sequence, forced catastrophe, or failure farming.
- Test the principle using existing deterioration, succession and specialized continuity before adding content. A mastered policy may complete a chosen objective; this is not unattended discovery of an unknown campaign breakthrough.

## Asymmetric reliability (accepted experimental direction)

- Choice-dependent commitment and compatibility may improve some operational probabilities while reducing others. Do not make indiscriminate mixing universally optimal or force all mixed architectures to fail.
- Preserve deterministic discovery, permanent mastery and accessible manual bootstrap. No rare-roll progression, random disaster or reset farming.
- Valid failed attempts can consume specified inputs, labor and integrity or lineage; no successful-service experience. Rejected commands do not consume inputs or PRNG draws.
- Persist seed/random state, expose probabilities, log attempt/failure counts, and compare matched initial conditions across many seeds. The fixed commitment vector and exact failure consequences are provisional; avoid inevitable lineage destruction through repeated independent risks.
- Keep deterministic reference experiments unchanged and run regressions.

## Implementation discipline

- Define exact costs, qualifications, form integrity, terminal disposition, action ordering, versioned fixtures and objective predicates first.
- Keep simulation separate from presentation; deterministic integer cycles, unique IDs, atomic reservations, next-cycle availability, save/load and explicit failure feedback.
- Values remain provisional. Document implementation decisions and evidence; do not silently introduce features.
- Headless reference runs before UI; matched rule variants within one engine. Do not claim tests, fun, sustainability, originality or market demand without evidence.
- No framework or license commitment without documented need.
