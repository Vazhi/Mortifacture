# Headless simulation contract — verified PoC

Canonical design: [GDD v0.7](Mortifacture%20-%20Game%20Design%20Document%20v0.7.md). This is the reproducible implementation contract for the current headless workshop, not final game balancing.

## Runtime and boundaries

- Native JavaScript ES modules, Node 22 verified, no third-party runtime dependencies.
- Public entry: `prototype/session.mjs` / `createSessionAPI` with the engine, recovery, lifecycle, objective and scarcity factories. Historical raw engine and experimental forced-outcome controls remain internal.
- Commands advance deterministic integer cycles; narrative time and UI pacing are separate. No offline catch-up.
- Persist version-2 session state (current explicit exposure authorization added): scenario and named fixture, full configuration, inventories, unique physical IDs, lineages and predecessors, service histories, remaining integrity, assignments, mastery, artifact investigations, objective evidence, policy settings, RNG state, active commitment and transition history. Schema, accounting, certified recovery and current exposure provenance are validated before and after dispatch. Certified schema-1 saves migrate; uncertified or exposed schema-1 saves lacking current provenance are rejected. Import is not cryptographic authentication or reconstruction of every historical action.
- Deterministic mode is the reference default; optional seeded fixed-vector and architecture-linked modes are experimental. No force-success/failure control is exposed by the session interface. Deterministic investigation is independent of operational success; mastery requires successful demonstration.
- Only public advertised variant C configurations are admitted. A/B are internal comparison controls. Campaign civilization succession and Genesis T48–T51 are deferred.

## Five functional nodes

| Node | Existing operations |
| --- | --- |
| Source | Periodic remains and ambient baseline mana; reclaim remains into structural material |
| Thermal service | Ambient gathering, thermal-specialist remains conversion |
| Binding service | Animation, conservative animation, binding-specialist reconstruction |
| Retirement | Consume a form for material and at most one eligible imprint |
| Successor construction | Forge a specialist, runic reincarnation |

All nodes use shared inventories. Workers carry one inherited property (none/thermal/binding/runic); routes are represented by assignments and explicit operation requests. No separate material logistics, repair industry, storage graph, research currency or additional node type.

## Fixtures

| Scenario | Initial property + blank | Initial remains/material/mana | Baseline remains/mana per cycle | Constrained candidate override |
| --- | --- | --- | --- | --- |
| Expansion | thermal | 4/2/4 | 3/1 | Mana 1 every 6 cycles; ambient yield 1 instead of 2 |
| Conservation | binding | 3/6/8 | 1/3 | Remains 1 every 6 cycles |
| Continuity | runic | 4/6/8 | 2/2 | Remains 1 every 4 cycles |

Two initial workers, no learned pathway mastery, one starting artifact clue. Baseline fixtures and constrained candidates are explicit named alternatives, not automatic changes to the final game. All six have legal deterministic objective and capability-access paths; unsupported arbitrary public configuration overrides are rejected. All have positive periodic mana and remains supply, enabling depleted-founder recovery. Zero passive mana is an internal stress fixture only.

## Recipes and service

| Operation | Inputs | Outputs and prerequisites |
| --- | --- | --- |
| Ambient | One worker cycle | 2 mana (1 in constrained Expansion); thermal service +1 |
| Convert | 1 remains, thermal specialist | 6 mana on success; thermal service +1 |
| Animate | 1 remains, 3 mana | 1 blank form on success; worker earns binding +1 |
| Conservative animate | 1 remains, 4 mana | 1 blank form dependably; worker earns binding +1, normal wear |
| Lich animation | 1 remains, 3 mana | 1 blank form; no worker needed; no worker service history |
| Reclaim | 1 remains | 2 material; at most once per cycle |
| Reconstruct | 2 material, 3 mana, binding specialist | 1 blank form on success; binding service +1 |
| Retire | 1 eligible form | 1 material and at most one imprint, chosen: thermal >=3 thermal services, binding >=2 binding services, runic both on same form, or none |
| Forge | 2 material, 4 mana, 1 chosen imprint, binder with >=2 binding services | 1 new specialist lineage on success; operator earns binding +1 |
| Reincarnate | 2 material, 3 mana, runic operator; 1 new-property imprint only when changing to a different nonblank property | One successor replaces target; selected history (thermal/binding/both/none) and lineage preserved; external operator earns binding +1, self-renewal no extra history; no retirement outputs |

Initial integrity 30, natural decay 1/cycle, successful productive wear 1, fresh newborns are not aged in creation cycle. Terminal forms cannot act or be harvested. No maintenance or repair loop. Automatic retirement requires mastered path, compatible idle replacement and recovery admission; specialization changes clear incompatible old roles. Technical cap 256 is not an economic cap. Policy population targets are controller choices.

## Cycle order and transactions

1. Begin cycle; source outputs are staged, not immediately spendable. Snapshot architecture support.
2. Process explicit commands in stable listed order, validate requirements, reserve each actor/target/replacement once, pay legal inputs, resolve outcome. Blocked operation does not spend or draw RNG. Outputs staged until cycle end.
3. Public routine batch admits at most one risky operation and one new population birth per cycle, testing both possible outcomes against the recovery witness. Deterministic nonconflicting work may share a batch. A renewal adds one physical ID but no population birth. Historical kernel assignment/policy phase remains as comparison control.
4. Apply bounded stress decay and natural deterioration; remove exhausted forms with no harvest; add births and pending outputs.
5. Record actual gross paid/produced resource flows, statistics, event evidence and selected objective. Explicit player command batches reset the autonomous objective window and count as manual interventions; policy ticks do not. Investigation/policy editing without time advancement does not create work or mastery.

In seeded risk, valid failed operations consume applicable inputs, reserve participating workers, grant no successful service, and impose temporary stress. Stress is incremented by 2, bounded at 3, decremented at decay; ordinary failure gives one extra integrity loss on attempt tick, baseline resumes next cycle. Eligible risk attempts require unstressed actors with sufficient integrity; no immediate fatal renewal roll in the current controller. The historical fatal-roll script remains a comparison control only.

Reliability control: capped probability min(0.98, 0.18 + 0.70 domain share + 0.06 matching property + 0.08 min(1, experience/5)); fixed shares sum to one. Optional architecture share is derived from eligible living capacity: each unstressed viable specialist contributes one unit to its property; qualified blank contributes one unit split among thermal/binding qualifications; unqualified/stressed/terminal workers contribute none; equal fallback when no support. At tick start snapshot shares. This is provisional, not a final balancing prescription.

## Recovery invariant

Supported productive controller assumptions: integer contracts, positive remains extraction rate with bounded period R, nonnegative periodic baseline mana, positive ambient yield A, conservative cost C, natural decay D>=1, wear W>=0, fresh lifetime I satisfying I > max(R,ceil(C/A))*D + ceil(C/A)*W + D, initial population <= I+1, technical cap >=3I+3, at most one population birth plus one renewal per tick. Public fixtures satisfy these bounds and positive founder supplies.

For state at tick n, actual source inflow over t cycles is rate * (floor((n+t)/period)-floor(n/period)). The witness searches a surviving uncommitted actor, finite t<I, sufficient remains at t, and g=max(0,ceil((C-current mana-actual passive mana over t)/A))<=t gathering cycles. Actor integrity after t natural-decay steps, actual remaining stress and g work wear must be positive. If a single actor cannot supply all required energy, the witness also searches cooperative schedules: choose surviving birth actor, allocate early gather actions among uncommitted helpers up to their actual usable integrity and the birth actor's post-wear survival budget. Helpers may contribute their final service before expiring. Early allocation is sufficient by nonnegative natural decay and wear, and output arrives next cycle. The certificate contains an executable first batch and full cooperative schedule. A legal conservative birth at t finishes the sequence. The capacity margin follows because every physical ID lasts at most I cycles and at most two are created per cycle, in addition to at most I+1 initial workers.

An idle step is allowed only if a witness survives it; otherwise execute the witness's first gather batch or conservative birth. Its remaining suffix is feasible by the same inequality. A fresh child has enough lifetime for the worst extraction wait and required gathering, giving a repeatable cycle. Greedy admission checks success and failure branches of at most one risky action; deterministic work has no additional stochastic outcome. Each admitted next state retains a witness. Induction therefore covers arbitrary permitted failure strings in the supported controller, not arbitrary raw-kernel calls, unvalidated imported states or future campaign mechanics. A protected transition additionally excludes committed IDs from the witness; uncommitted background work follows ordinary rules. Exposed transition may end in regression, advancement, unverified survival or collapse. The witness is sufficient, not a complete solver for all possible recovery routes. The revised public boundary proves that every accepted action from a certified protected state remains certified except an explicit exposure authorization. Public imports must have current certification or current exposure provenance. The oracle exhaustively enumerates the bounded dependable gather/idle/birth abstraction (5,184 cases, 3,002 successful real replays, 374 cooperative, zero mismatches); it supplements the invariant rather than replacing it.

Public recovery status: protected (dependable certificate, excluding active commitments), exposed (explicit active authorization), uncertified (surviving forms without certificate), collapsed (no workers). Uncertified is not impossible. Read-only assessment lists verified one-step advanced alternatives whose successful branch recertifies, with actual cost, success probability and failure certification. An explicitly requested `attemptRecovery` is allowed only during a current uncertified exposure; success clears exposure when certified, failure pays actual inputs and may remain uncertified. Inspection never consumes RNG. No claim that unlisted multistep strategies are impossible.

The lich can explicitly animate at normal cost after loss of recovery or found a new workforce after collapse. Depleted public fixtures obtain required inputs from actual positive source flows; zero-passive-mana stress remains non-advertised because depleted founder mana may be unavailable. No free grant. New founding resets the selected objective record but retains knowledge/mastery; full historical legacy is deferred.

## Objective contracts

- Expansion: net +3 workers within 12 consecutive autonomous cycles.
- Conservation: 30 consecutive autonomous cycles, population never below 3 after a cycle, no net workforce loss, >=4 reconstruction births and >=half of births reconstructed, >=1 retirement, nondecreasing material.
- Continuity: choose existing lineage; preserve binding qualification through >=2 autonomous reincarnations and use it in a later successful forge while retaining the lineage.

Completion is first-passage evidence, not permanent sustainability or a campaign achievement. Each fixture offers the corresponding objective; no other affinity is mandatory. Named policies with bounded editable parameters and manual overrides are persistent. Public continuity renew/late policies enable guarded self-support: the selected lineage may conservatively reproduce if no other actor is available and its integrity and material reserve suffice, preventing an otherwise idle one-worker trap. Historical comparison policies can disable it. Exact objective thresholds and prices are provisional.

## Reproduction

```sh
node prototype/run-tests.mjs
```

[Native Node 22 CI](https://github.com/Vazhi/Mortifacture/actions/runs/46257485089): 20 suites, 158/158 assertions, legal reference PASS, all 47 headless evidence links and all six revised mechanical gate evidence checks pass; no remaining scope-limited headless requirement status. T48–T51 campaign-deferred.
Verified code commit `b7650a5f218f184a88cee6c1034e166300f0488f`. See [robustness review](Headless%20Robustness%20Review.md) for sampled parameter ranges, conditional strategic results, negative findings and limitations. This is mechanical evidence, not a claim of human enjoyment, universal optimality, production security or final campaign validation.

## Phase C integration extension (verified)

The existing schema-2 normal session retains its validated boundary. Interface extensions expose read-only catalog, admission plan, command preview and next-policy requests from the authoritative recovery/kernel code. A custom `routes` policy stores bounded lifecycle thresholds, selected property, requested specialist count, workforce target and opt-in cultivate/retire/forge/renew/reclaim rules. Actual assigned service roles execute as guarded requests, with incompatible assignment rejected before use. Existing named adaptive policies remain available. No new resource or economic recipe was added. Comparison A/B/C are deterministic matched blank-start sessions in a separate replay-validated adapter, with successful manual operation permissions for repeat policies; the journal is authoritative and imported mutable state is not trusted. This does not change the ordinary C objective/fixture contract. [Native Node regression](https://github.com/Vazhi/Mortifacture/actions/runs/46264066196): 178/178 assertions, 21 suites, 47/47 headless evidence links, R1–R6 evidence pass. [Browser acceptance](https://github.com/Vazhi/Mortifacture/actions/runs/46264066171): 26/26 checks each in Chromium 141.0.7390.37 and Firefox 142.0.1, zero uncaught page errors. See [interface review](Interface%20Acceptance%20Review.md).
