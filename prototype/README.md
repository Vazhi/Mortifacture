---
project: mortifacture
gdd_version: "0.6"
status: experimental
---

# Headless simulation — experimental review

## Run

Dependency-free JavaScript ES modules. Execute locally with Node.js:

```sh
node prototype/experiments.mjs
node prototype/reference.mjs
node prototype/filters.mjs
node prototype/reliability.mjs
```

The initial assertions and reference sequence were executed as JavaScript in the tool runtime. The modules contain the same function bodies; the Node CLI wrappers have not been executed in Node itself.

## Revised developmental-filter experiment

Executed the revised JavaScript engine in the tool runtime: 15/15 original assertions, the existing legal reference sequence, and 12/12 new assertions passed. Node CLI execution remains unverified. `results-initial.json` is the historical pre-revision result, not a current rerun. `results-filters.json` records the new experiment.

A common Continuity fixture runs for 100 cycles under a chosen staffing target of eight. Continuing the same policy to tick 314 maintains 6–8 workers over the final 100 observations, ends with 2,126 mana and no specialists or mastery, and cannot perform reincarnation. Nine manual commands after the common checkpoint demonstrate runic and thermal forging and two renewal paths by tick 114. No inventory or entity state is injected. From that checkpoint three policies run for 200 cycles without manual commands:

| Policy | Final population | Automatic renewals | Specialist births | Retirements | Thermal conversions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Renewal | 8 | 22 | 0 | 0 | 92 |
| Horizontal | 8 | 0 | 10 | 10 | 132 |
| Mixed | 8 | 35 | 1 | 1 | 237 |

Renewal retains original runic lineage 43 and thermal lineage 44; horizontal succession maintains thermal capacity but loses the runic lineage and replaces the original thermal lineage; mixed retains both and another thermal lineage. All four branches exhibit nonnegative endpoint stock drift for remains, material and mana over the final 100 observations. This is bounded evidence of operation under chosen supply and policy conditions, not proof of indefinite sustainability. The basic policy's chosen staffing target is not a new global cap. The initial runic specialist expires naturally during the common prefix, so the subsequent capability is a recovery of an inherited-but-lost possibility, not proof of entirely novel campaign discovery.

Engine changes: nonzero binding allocation for small workforces, demonstrated retirement plus forge gate for automatic specialist construction, explicit property-specific renewal path mastery, optional guarded horizontal succession and idle reserve. These are provisional controller contracts; manual retirement/forge provenance is still coarse, and automation is not a research planner. The initial failed population-equality assertion was corrected to check lineage replacement and unrelated births/losses separately; the counterfactual tick included four unrelated births, not a reincarnation-created population gain.

## Initial findings (historical)

- 15/15 initial assertions passed; these are not the complete 36 GDD requirements.
- The paired history probe distinguishes fixed crafting from service-dependent extraction. The initial A/B/C comparison is not a cost-matched gameplay experiment.
- A 12-tick Expansion reference sequence starts from the declared fixture (two workers, including an inherited thermal specialist) with no additional state mutation. It harvests all three imprints, performs thermal conversion and binding reconstruction, forges four specialists, changes a lineage's specialization by reincarnation, and uses its preserved binding qualification to forge a successor. 26 manual commands, 0 blocked operations, final population 9. This validates reachability of these operations in one fixture, not autonomy or objective completion.
- Renewal versus retirement has a concrete trade-off in the paired probe: renewal retains two workers and one qualified binding specialist with four structural material and no binding imprint; retirement leaves one worker, no qualified binding specialist, seven material and two binding imprints. The probe uses prepared states, not a natural playthrough.
- Twelve 60-tick runs across three scenarios and four staffing policies reveal a fundamental problem. The default rates let ordinary ambient collection and animation generate substantial workforce growth without maintaining specialized lineages. For example, the Expansion rebuild-heavy policy grows from two to 57 workers. This is not evidence of a compelling succession economy.
- The ambient-heavy policy assigns zero binders at the two-worker start because the ratio is rounded down. Its collapse is an allocation artifact, not evidence of an economically meaningful dependency phase.
- The long-run policy grid does not continuously forge or renew inherited specializations. Initial inherited specialists eventually expire. Most differences are throughput effects, not proven strategic diversity. Mana accumulates, remains are binding, and many work attempts block. This is a negative result for the current balance and controller, not a claim that the overall design fails.
- Positive early growth and a small positive end-window net change do not prove sustainable growth. Growth is measured as births minus permanent removals; one-for-one renewal is population-neutral.

## Provisional contract

The kernel uses integer ticks, baseline remains and mana inflow, ambient mana, destructive thermal conversion, normal-cost manual animation, binding reconstruction, qualified forging, selective retirement, runic renewal and predictable natural/work wear. Source and operation outputs are available on the following tick. Commands are processed in listed order, then the simple policy, then assigned work in stable worker order, then natural deterioration. Expired forms are removed without recovery; newly produced forms do not decay until their first full tick. These are experimental implementation decisions, not new accepted GDD mechanics.

Default rates: 30 integrity, 1 natural decay plus 1 wear per productive operation, 3 thermal and 2 binding service events for extraction, 2 ambient mana, 6 mana per consumed remains, 3 mana plus 1 remains for animation. Scenario rates and all recipe costs are visible in engine.mjs. A technical cap of 256 is not intended as the economic balance mechanism.

## Limits

- No playable interface, actual editable graph, artifact discovery UI, objective predicates, save validation, full manual demonstration provenance, automated hybrid routing, automated specialist forging, or complete scenario-objective matrix.
- The simplified policy controller is a test instrument, not the final automation interface. It can assign roles each tick. Mastery on retirement currently tests eligibility, not full path provenance.
- Several assertions use prepared states to isolate mechanics. Only the separate reference sequence is a legal uninterrupted fixture path. No claim of 36/36 GDD tests or playtesting.

## Next experimental gate

1. Make legal, persistent lifecycle policies cultivate, harvest and replenish specialists, and reserve resources for qualified renewal. Test that preserved qualifications produce value unavailable to fresh replacements.
2. Fix zero-binder rounding as a controller bug; do not mislabel it economic dependency.
3. Sweep ordinary animation and ambient collection costs against deterioration, recovery throughput, and specialized capability costs. Seek conditions where basic reproduction can stabilize but distinct strategies materially change attainable operations, not simply scale birth rates. Maintain an accessible zero-workforce recovery path.
4. Compare history-sensitive decisions against the fixed-recipe control under comparable costs. Track retained versus harvested qualifications, opportunity costs, distinct reachable capabilities, blocked work and manual interventions, not merely population totals.
5. Require the three selected objectives to reward different legal paths. If inheritance is unnecessary in every case, or mandatory in the same sequence in every case, the design has not met its genre-subversion hypothesis.

### Accepted developmental-filter gate

Use the existing workshop to test that stable autonomous reproduction need not confer new qualitative abilities. Compare prolonged operation of a mastered policy against a legal change in lifecycle configuration or newly demonstrated principle. The former should be permitted to remain sustainable; the latter should unlock a meaningful capability rather than merely increase output. After demonstration, automation should execute the solved path. Do not interpret an unattended completion of a previously mastered objective as failure. No scripted catastrophe, artificial extinction trigger, or mandatory reset. This is a new experimental requirement, not a result of the recorded runs.

Do not add content, increase numerical multipliers, or implement the UI to conceal these weaknesses. No commercial originality or player enjoyment is established by this experiment.


## Remaining validation

The developmental-filter gate is partially supported in one fixture. The same policy waiting cannot perform a new operation, and adaptation changes actual legal operations. This is not evidence that all alternative strategies are meaningful or that the campaign cannot be fully automated. Mana remains abundant, the mixed strategy consumes more remains but has not been shown to face a consequential scarcity trade-off, and holding population near eight conceals expansion dynamics. Next compare constrained supply and costs across all scenarios, use meaningful objective predicates and complete mastery provenance, and test reachable capabilities under comparable costs and without a chosen low staffing target. Do not create arbitrary milestones or forced collapses to manufacture a filter.


## Asymmetric reliability — first optional variant

The accepted direction is choice-dependent operational reliability, not a universal percentage upgrade. The deterministic baseline remains unchanged. The optional variant assigns a normalized fixed commitment vector (thermal/binding/runic); the illustrative probability is 0.18 + 0.70 × domain commitment + 0.06 matching-property bonus + up to 0.08 relevant experience, capped at 0.98. This is a stand-in for civilizational architecture, not an accepted final interface or probability curve. A saved xorshift32 state provides reproducible trials.

Automated animation, conversion, reconstruction, forging and reincarnation roll after paying inputs; failures use the operator's turn and wear, award no experience, and failed reincarnation destroys the target (permanent loss). Ambient collection, retirement, reclamation and direct manual commands remain deterministic in this first experiment. The latter may offer a manual bypass; do not adopt without addressing it. Blocked commands do not draw RNG.

Re-ran all 27 prior assertions and legal reference sequence; passed. Six additional assertions passed, including PRNG replay, failed conversion cost, blocked command handling, normal-cost manual recovery, opposing probability changes, and population/inventory/ID invariants. 720 runs (5 commitment profiles × 3 lifecycle policies × 48 seeds), 200 cycles each, branched from the same tick-114 Continuity demonstration. See results-reliability.json. Node CLI itself remains unverified.

| Mixed-policy commitment | Population survives | Thermal present | Runic present | Both original lineages retained |
| --- | ---: | ---: | ---: | ---: |
| Equal | 48/48 | 32/48 | 0/48 | 0/48 |
| Thermal + binding | 47/48 | 33/48 | 0/48 | 0/48 |
| Binding + runic | 48/48 | 34/48 | 0/48 | 0/48 |
| Binding focus | 48/48 | 42/48 | 0/48 | 0/48 |
| Runic focus | 48/48 | 22/48 | 8/48 | 1/48 |

Negative finding: equal commitment fails continuity, but even focused runic renewal is fragile. All profiles generally preserve basic population, and mixed policies can still perform well on thermal capability. Thus this does not establish general statistical unviability of equal investment or strategic superiority of focused architectures. With repeated independent fatal renewals, even high single-attempt reliability compounds into eventual loss if no redundancy/recovery is available. The current controller does not replenish runic lineages automatically; this is a major confound. Abundant starting resources, chosen staffing target eight, and one fixture limit the experiment.

Next gate: distinguish failed attempts that permit recovery/retry before exhaustion from terminal failures; test redundant runic capacity, reserve policies and architecture-derived compatibility under constrained supply. Compare viability of intended objectives rather than raw population, and demonstrate at least one statistically robust continuity strategy without making equal investment artificially forbidden. Do not simply tune probabilities to obtain the desired answer.


## v0.7 superseding direction — not yet implemented

The accepted core loop is preparation, production, player-initiated developmental transition, and resolution. Valid failed operations temporarily accelerate deterioration; the additional rate dissipates. Ordinary autonomous operation must preserve at least one defined recovery path despite unlucky sequences. All essential recovery paths can be compromised only by consequential player-authorized risk. Collapse is distinct from the lich being able to found again. No resource floors, instant fatal renewal rolls, scripted disasters or separate challenge mode.

The existing reliability.mjs sweep and engine are historical experimental controls, not the accepted v0.7 failure model. The 33 assertions and reference sequence predate this change. Define recovery and a minimal transition in existing mechanics before revising the engine. Test T37–T43, including worst-case failure sequences, legal advancement/stagnation/collapse and continuing automation of mastered paths. No implementation or execution of these new tests yet.

### Accepted productive-capacity commitment (not implemented)

A transition stakes existing productive workers, qualified lineages and their assignments. Committed capacity cannot simultaneously serve its former function. Uncommitted production and normal deterioration continue; failed attempts apply temporary extra deterioration. Preparation should distinguish reserves from actual independent replacement and recovery paths. Abort releases surviving reversible commitments, not spent resources, elapsed wear or completed transformations. Test T44–T45 alongside T37–T43. No new infrastructure mechanic or universal commitment slider. Recovery-path definition and proof remain the immediate blocker; no new simulation results.

### Accepted conservative recovery (not implemented)

Define a dependable basic reproduction cycle through resource access, energy and reproduction, using ordinary inputs, time and deterioration. Conservative operation is limited to basic recovery, not new capabilities; exact costs and duration remain provisional. Routine guards must preserve a constructive recovery witness for all permitted failures, not arbitrary resource or worker floors. Loss of advanced properties is regression if basic recovery remains viable. Test T46–T47 alongside T37–T45; no new simulation has been executed. The next gate is proving the conservative cycle before testing risk commitments.
