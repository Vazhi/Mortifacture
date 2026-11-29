# Mortifacture — implementation instructions

Read [GDD v0.7](docs/Mortifacture%20-%20Game%20Design%20Document%20v0.7.md), [development plan](docs/Development%20Plan.md), and [design review v0.7](docs/Design%20Review%20v0.7.md). Earlier versions are historical only. The revised headless H1–H7 and R1–R7 gates are complete within the [simulation contract](docs/Headless%20Simulation%20Contract.md). Phase C (minimal interface) is complete against [C1–C9](docs/Interface%20Definition%20of%20Done.md); initial owner playtest identified opening/time-control blockers. C′ Awakening pre-playtest iteration is technically complete; resume human Phase D retest. Gate is defined in [Awakening Definition of Done](docs/Awakening%20Definition%20of%20Done.md). The default portrait game starts from a phylactery, no gifted body or workers, and runs continuously while active. The original laboratory is separate. Preserve actual resource accounting and progressive discovery; do not expose test clock controls in the normal game. Read [interface acceptance review](docs/Interface%20Acceptance%20Review.md) and [user guide](docs/Workshop%20User%20Guide.md). Run `node prototype/run-tests.mjs` before changing simulation behavior and browser integration tests before changing the interface or adapter. The UI dispatches only through session or replay-validated comparison adapters; no player-visible forced outcomes.  No raw-engine or forced-outcome bypass in UI; use session schema 2 and expose the protected/exposed/uncertified/collapsed distinction. Conditional recovery is an explicit authorized operation, not a guarantee. Preserve the strengthened recovery invariant and provisional parameter candidates; see the robustness review.  reopen affected headless gates if evidence warrants.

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
- Valid failed attempts can consume specified inputs and labor and impose temporary extra deterioration; no immediate fatal roll or successful-service experience. Rejected commands do not consume inputs or PRNG draws.
- Persist seed/random state, expose probabilities, log attempt/failure counts, and compare matched initial conditions across many seeds. The fixed commitment vector and exact failure consequences are provisional; avoid inevitable lineage destruction through repeated independent risks.
- Keep deterministic reference experiments unchanged and run regressions.

## Preparation, production and transitions

- The central loop is preparation, production, deliberate developmental transition, and resolution (advancement, stagnation, collapse).
- During protected development, preserve a constructive recovery path during routine automation, including worst-case permitted failures and natural deterioration. No arbitrary inventory floors or free grants.
- Conservative basic operations are dependable when legally executable, with ordinary resource/time/wear costs and limited scope. Recovery requires a repeatable route through input access, energy and reproduction; advanced capability loss alone is regression, not collapse. Prove an executable recovery witness before declaring protection; no reliance on the lich's manual re-foundation or immortal workers.
- Before the milestone, only consequential player authorization may expose all essential recovery paths to simultaneous loss. After deliberate qualitative advancement ends protection, ordinary automation may lose those paths through actual mechanics.
- The protection-ending milestone must be explicitly authorized, qualitative, and irreversible within the civilization. Waiting and accumulation cannot trigger it. Preserve conservative operations and mastery; remove the mandatory recovery guard, not the ability to recover. No automatic damage or inevitable extinction. The accepted campaign milestone is the Genesis Threshold (working name): deliberately adopt demonstrated self-reproducing biological life as the civilization's foundation, opening further biological development. Discovery, failed attempts and successful demonstration alone do not permanently expire protection. Exact prerequisites, self-reproduction criteria and mechanically meaningful adoption conditions remain open; do not implement a guard-only switch. Retain undead infrastructure as an optional competing recovery route. The primary biological reward is population-level adaptive inheritance, supported by natural reproduction: heritable variation and selection across generations under player-shaped conditions. Preserve undead precision. Living/undead interaction is conditional complementarity plus economic competition: use actual exchanges, scarce inputs and dependencies, not mandatory mutual reliance, fixed ratios or arbitrary hybrid bonuses/penalties. Evaluate focused and complementary architectures; shared dependencies may defeat recovery independence. Exact mechanics are deferred. Automate established reproduction, not automatic discovery of all capabilities through waiting. No full genetics/ecology system is specified. Biological simulation remains outside the PoC; a headless proxy cannot validate the milestone's biological reward.
- The main stake is existing productive capacity: commit workers, lineages and assigned functions exclusively to an experiment; normal wear and uncommitted production continue. Resources support resilience but cannot substitute universally for capability.
- Preview displaced functions and recovery paths. Abort generally releases surviving reversible commitments, never refunds incurred costs or reverses completed transformations. No universal commitment slider or new infrastructure damage system.
- A transition must arise from existing mechanics. Do not add a challenge mode, scripted disaster or mandatory stage sequence.
- The old direct fatal renewal roll is superseded experimentally; replace it with temporary bounded deterioration. Retain old results as historical evidence. Define the recovery invariant before claiming protection.
- Mastered pathways remain automatable; survival alone is not proof of an advancement.

## Implementation discipline

- Define exact costs, qualifications, form integrity, terminal disposition, action ordering, versioned fixtures and objective predicates first.
- Keep simulation separate from presentation; deterministic integer cycles, unique IDs, atomic reservations, next-cycle availability, save/load and explicit failure feedback.
- Values remain provisional. Document implementation decisions and evidence; do not silently introduce features.
- Headless reference runs before UI; matched rule variants within one engine. Do not claim tests, fun, sustainability, originality or market demand without evidence.
- No framework or license commitment without documented need.
