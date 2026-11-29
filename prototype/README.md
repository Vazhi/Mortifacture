---
project: mortifacture
gdd_version: "0.7"
status: headless-complete-revision-2
---

# Headless simulation — experimental review

## Current exit status

Revised headless H1–H7 and R1–R7 are complete within the [simulation contract](../docs/Headless%20Simulation%20Contract.md). [Native Node 22 CI](https://github.com/Vazhi/Mortifacture/actions/runs/46257485089): 20 suites, 158/158 assertions, legal reference PASS, all 47 headless evidence links and all six revised mechanical gate evidence checks pass; no remaining scope-limited headless requirement status. T48–T51 campaign-deferred. See [final ledger](../docs/Headless%20Definition%20of%20Done.md) and [robustness review](../docs/Headless%20Robustness%20Review.md). Older results, proof limitations and unverified Node statements below describe historical experiment stages; the current supported public contract is schema 2.

## Run

Dependency-free JavaScript ES modules. Complete suite: `node prototype/run-tests.mjs`. Individual historical suites:

```sh
node prototype/experiments.mjs
node prototype/reference.mjs
node prototype/filters.mjs
node prototype/reliability.mjs
node prototype/recovery-experiments.mjs
node prototype/opportunity-experiments.mjs
node prototype/lifecycle-experiments.mjs
node prototype/objective-experiments.mjs
node prototype/scarcity-experiments.mjs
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


## v0.7 superseding direction — historical specification checkpoint

The accepted core loop is preparation, production, player-initiated developmental transition, and resolution. Valid failed operations temporarily accelerate deterioration; the additional rate dissipates. Ordinary autonomous operation must preserve at least one defined recovery path despite unlucky sequences. All essential recovery paths can be compromised only by consequential player-authorized risk. Collapse is distinct from the lich being able to found again. No resource floors, instant fatal renewal rolls, scripted disasters or separate challenge mode.

The existing reliability.mjs sweep and engine are historical experimental controls, not the accepted v0.7 failure model. The 33 assertions and reference sequence predate this change. Define recovery and a minimal transition in existing mechanics before revising the engine. Test T37–T43, including worst-case failure sequences, legal advancement/stagnation/collapse and continuing automation of mastered paths. No implementation or execution of these new tests yet.

### Accepted productive-capacity commitment (prior checkpoint)

A transition stakes existing productive workers, qualified lineages and their assignments. Committed capacity cannot simultaneously serve its former function. Uncommitted production and normal deterioration continue; failed attempts apply temporary extra deterioration. Preparation should distinguish reserves from actual independent replacement and recovery paths. Abort releases surviving reversible commitments, not spent resources, elapsed wear or completed transformations. Test T44–T45 alongside T37–T43. No new infrastructure mechanic or universal commitment slider. Recovery-path definition and proof remain the immediate blocker; no new simulation results.

### Accepted conservative recovery (prior checkpoint)

Define a dependable basic reproduction cycle through resource access, energy and reproduction, using ordinary inputs, time and deterioration. Conservative operation is limited to basic recovery, not new capabilities; exact costs and duration remain provisional. Routine guards must preserve a constructive recovery witness for all permitted failures, not arbitrary resource or worker floors. Loss of advanced properties is regression if basic recovery remains viable. Test T46–T47 alongside T37–T45; no new simulation has been executed. The next gate is proving the conservative cycle before testing risk commitments.


## v0.7 recovery and transition experiment — implemented within a restricted controller

The new [recovery controller](recovery.mjs) wraps the shared kernel, retaining the deterministic baseline and historical stochastic variant as comparison controls. [Experimental assertions](recovery-experiments.mjs) and [recorded results](results-recovery.json) cover the new behavior. Re-execution in the JavaScript tool runtime passed 15/15 new assertions, 33/33 earlier assertions and the prior legal reference sequence. The 47 GDD requirements are not a one-to-one mapping to these assertions; full coverage and local Node CLI execution remain unverified.

### Provisional mechanics

- Conservative animation costs one remains and four mana (ordinary risky animation costs three mana). It produces a normal worker, uses the operator's turn and ordinary wear, and draws no randomness. No free resources or protected worker integrity.
- Valid risky failures pay inputs, award no service experience and apply one extra deterioration point on the attempt tick. The next tick returns to baseline. Risky operations require zero residual stress and enough integrity to survive the immediate failure; this is an admission condition, not an integrity floor.
- Recovery witness: find a surviving uncommitted operator and finite wait until source inflows cover conservative animation and a capacity slot is available. The witness accounts for actual elapsed natural decay and stress. No viable witness is an unverified state, not automatically collapse.
- Routine operation checks both outcomes of at most one stochastic action in a tick. If either would destroy the witness, fall back to a dependable action or safe idle cycle. Transition authorization explicitly identifies participants, displaced roles, cost, initial reliability, and an independent recovery witness. Protected transitions preserve that witness; an explicit player authorization can waive it for an exposed transition.
- A new runic renewal path is the only implemented developmental transition. Committed participants cannot perform ordinary work. Uncommitted dependable work can continue. A failed transformation stabilizes using its actual stress countdown before retry; abort releases surviving participants without undoing costs or wear. Successful demonstration unlocks the path for guarded routine use. Collapse is recorded when no autonomous operators remain, rather than when an arbitrary stock or score reaches zero.

### Constructive invariant (scope-limited)

Assume a legal enabled state, positive constant baseline remains and mana inflows, integer decay, fresh integrity sufficient to wait for conservative inputs, technical capacity of at least two, and all ordinary actions routed through the wrapper. A witness is a finite idle prefix followed by one legal deterministic birth. If waiting one tick preserves a witness, idle is safe. Otherwise the existing witness must permit a birth now: if a longer idle prefix were needed, its remaining prefix would still witness recovery after one idle tick. The conservative birth creates a fresh unstressed form; even if the cap is then full, an older form must expire before the newborn, and the fresh lifespan is sufficient for source inflows to cover the next birth. Thus fallback preserves a witness. The controller admits a proposed action only if both outcomes retain a witness, and checks the actual next state. By induction, protected routine operation in this model retains a recovery witness under any sequence of permitted success/failure outcomes. This is not a proof for the eventual game, concurrent arbitrary policies, zero passive supply, arbitrary imported states, or direct calls bypassing the wrapper. Unsupported initial states are rejected; one tested example is two synchronized workers at a cap of two.

### Evidence

Three 600-cycle conservative-only runs and three 600-cycle forced-failure runs cover the three fixtures. In forced-failure runs every admitted risky animation fails; minimum population is one, all runs preserve recovery, and none use the protagonist. Failed attempts / guarded requests / conservative births: Expansion 167/433/25; Conservation 309/291/29; Continuity 304/296/29.

The transition experiment uses 96 paired seeds per commitment profile, 576 runs total. Exposed and prepared branches originate in the same Continuity fixture; the prepared branch spends resources and work on an independent third worker and commits at tick 26 rather than 27. This is a legal preparation comparison, not a perfectly time- or stock-matched experiment. First-attempt probability is unchanged within each pair.

| Profile | Model success probability | Exposed: advance / collapse | Prepared: advance / stagnate / collapse |
| --- | ---: | ---: | ---: |
| Equal | 47.33% | 51 / 45 | 51 / 45 / 0 |
| Runic | 76.50% | 81 / 15 | 81 / 15 / 0 |
| Binding | 31.00% | 29 / 67 | 29 / 67 / 0 |

In the exposed checkpoint both workers have integrity three. A failed renewal leaves both alive at integrity one; on the next cycle, after stress dissipates, baseline decay exhausts them unless the player aborts and releases the last available replacement opportunity. The prepared branch maintains an independent worker; failure is survivable without advancement. Success is a demonstration of one renewal path, not completion of a civilization objective. Separate tests verify abort, exclusive commitment, uncommitted work, seeded replay, rejected commands, and subsequent automation of mastered renewal.

### Remaining blockers

The witness only guarantees basic reproduction in the current passive-supply model; it does not guarantee preservation of specialist lineages, net growth, meaningful economic self-sufficiency, or general recoverability in a depleted/dependent economy. The controller uses explicit single-action routine commands, not a complete persistent policy scheduler. Transition support is limited to runic renewal, with at most one dependable background operation. There is no full save validation, full discovery provenance, objective resolution, new-era founding flow, or integrated UI. A state without a witness but with surviving workers can be unverified rather than classified as collapse. The technical cap is not a balance mechanism. Risk comparison uses fixed experimental commitment weights, and a single inexpensive extra worker neutralizes collapse risk in the sampled prepared case. This is evidence of preparation changing failure consequences, not evidence of a compelling risk/reward frontier or generally unviable equal investment.

Next: integrate protected recovery with actual autonomous lifecycle policies; compare preparation portfolios at matched stocks, time and available capability; establish meaningful commitment opportunity cost and constrained recovery through existing productive functions, rather than passive resource abundance; then validate scenario-specific objectives. Do not add artificial catastrophe triggers, resource floors, or extra systems to compensate for weak trade-offs.


## Productive recovery and preparation opportunity cost

The opt-in productive mode of recovery.mjs supports a zero-passive-mana stress fixture, with positive remains inflow. Conservative animation remains one remains plus four mana. Dependable ambient work now forms part of the executable recovery witness. The witness selects one surviving actor and a finite sequence of ambient gathering and idle steps followed by a conservative birth. It explicitly accounts for next-tick output, natural decay, work wear and residual stress. When idle is unsafe, the fallback executes the first step of the witness rather than granting resources.

The productive batch guard greedily admits prioritized compatible actions only if both possible stochastic outcomes retain a witness and all commands are legal in both branches. At most one stochastic attempt and one population birth per routine tick; a renewal may also create a new physical form. A transition supports one renewal and one dependable background birth. Under the admitted initial population <= initial integrity+1, maximum lifespan <= initial integrity ticks, and technical capacity >= 3*initial integrity+3, even two new physical forms per tick cannot bind capacity on a reachable protected path. A fresh worker can produce all conservative mana from scratch before expiry by the enable-time inequality. A witness's remaining suffix is feasible after executing its first deterministic step, and a completed birth supplies a fresh witness. Combined with branch admission this establishes the conditional invariant for reachable productive-mode states through the controller, not arbitrary imported states or direct kernel calls. The per-tick action limit is a provisional controller restriction, not an accepted economic cap.

Executed seven new assertions and reran all 48 earlier assertions and the legal reference sequence; passed. Eighteen 360-cycle runs (3 fixtures × 3 persistent request policies × seeded/all-fail mode) preserve a recovery witness, nonnegative inventories, and population accounting without manual intervention. In all-fail ambitious policies, population generally regresses to one; conservative fallback actually gathers mana and replaces workers. Cautious target-four policies sustain about 3.85–3.86 average workers. The seeded ambitious target-four policies achieve about 3.08–3.12; the seeded expansion target-eight policies achieve about 5.61–5.73. The different targets confound any comparison of inherent policy superiority. The scheduler covers basic animation and ambient/conversion requests, not full specialist succession or all graph actions. Only one seed per policy in this long-run comparison; no broad statistical claim.

### Time-matched preparation comparison

All branches begin with the same legal Continuity fixture, zero passive mana, and reach tick 24. The last available target-worker action can create a conservative reserve or complete thermal retirement eligibility before renewal. Preparing earlier on another worker eliminates the late forced choice while changing operator experience. Resource stocks differ as a consequence of the intervention; this is not a stock-matched or exactly probability-matched three-way comparison.

| Preparation | Mana before | Model first-attempt success | Advancement | Stagnation | Collapse | Qualified successor |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Late reserve | 14 | 76.5% | 81/96 | 15/96 | 0/96 | 0/96 |
| Qualification, exposed | 20 | 76.5% | 81/96 | 0/96 | 15/96 | 81/96 |
| Early reserve | 14 | 78.1% | 81/96 | 15/96 | 0/96 | 81/96 |

Qualification is actual thermal retirement eligibility of the renewed target, not a harvested imprint or civilization objective. The paired seed runs show a local late-stage risk/reward difference, but the early reserve counterexample prevents claiming that existential risk is necessary for the same reward. Exposed preparation retains six extra mana and one extra remains relative to reserve preparation; no meaningful advantage of this surplus has been demonstrated. Early reserve consumes the same mana/remains and total work as late reserve but the reserve is three ticks older; neither branch is strictly identical. No probability tuning to force risk.

### Limitations and next gate

Zero passive mana is a stress-test override, not a new scenario rule. If the workforce collapses with no mana in this override, the existing protagonist bootstrap cannot replenish mana from passive sources. The normal positive-supply fixtures remain unchanged. A depleted post-collapse founding contract is unresolved for zero passive supply. Do not adopt this override as a final economy without resolving that incompatibility.

The result supports local opportunity cost and protected productive recovery but not a robust strategic risk/reward frontier. Next compare legal alternative routes with actual competing uses of scarce qualified capacity and realized qualitative rewards (not only eligibility), using matched starting states and time/stock opportunity costs; test whether conservative planning remains a viable route rather than artificially requiring danger. Integrate persistent specialist cultivation, retirement and renewal policies, and test objective predicates. Full GDD coverage, UI, and Node CLI execution remain unverified. See opportunity-experiments.mjs and results-opportunity.json.

## Accepted revision — recovery guarantee expiration (not implemented)

The controller currently models protected development, with explicitly exposed experiments. The mandatory recovery invariant will expire after an informed player-authorized qualitative milestone that enables further advancement. Expiration is irreversible within the civilization; conservative operations and mastery remain, but ordinary automation can lose all recovery paths without further authorization. No direct damage or forced extinction. The player may remain protected indefinitely. The accepted campaign milestone is the Genesis Threshold: deliberate adoption of demonstrated self-reproducing biological life as the civilization's foundation, opening population-level adaptive inheritance supported by natural reproduction. Biological adaptation concerns heritable change across generations under player-shaped conditions, not automatic discovery by waiting. Discovery, failed attempts and successful demonstration alone do not permanently expire protection. Exact prerequisites, self-reproduction criteria and mechanical adoption conditions remain unresolved. Biology is deferred from the PoC; a headless protection-state proxy would not demonstrate actual biological advancement. Existing 55 assertions are historical protected-mode evidence; no post-milestone implementation or tests yet. See GDD T48–T50. The depleted zero-passive-mana bootstrap remains unresolved.

### Accepted campaign relationship (not implemented)

Living and undead systems have conditional complementarity and economic competition. Test concrete exchanges, shared resource bottlenecks and recovery-path independence before claiming mixed or focused superiority. No mandatory replacement or fixed population ratio, automatic synergy bonus, or arbitrary mixing penalty. Campaign T51 is deferred with biology; the existing 55 assertions do not validate it. No new simulation runs.


## Protected autonomous specialist lifecycle

The new `lifecycle.mjs` request generator integrates ordinary conservative births, ambient collection, thermal conversion, material reclamation, cultivation of thermal/binding service histories, retirement, forging and mastered reincarnation with `routineBatch`. Retirement and forging demonstrations now use an explicit guarded interface; ordinary commands cannot use a demonstration flag to bypass mastery. Retirement consumes a qualified donor and requires an idle replacement; forging consumes the imprint and inputs even on failure, without granting experience or mastery. The common Continuity setup reaches tick 21 with three retirement and three forging demonstrations, three authorized renewal demonstrations, zero blocked operations, and no injected resources. Successful stochastic outcomes are forced during this setup to isolate subsequent policy performance; this does not establish stochastic discovery reliability. All comparisons use zero passive mana and a chosen population target of nine.

Eight new assertions pass, and all 55 preceding assertions plus the legal reference sequence passed regression testing. 108 seeded 240-cycle runs (three reliability profiles × three policies × twelve seeds) and three forced-failure runs total 26,640 cycles. No collapse, negative inventory, ID/population accounting error, additional player intervention or spontaneous mastery in these runs. See `results-lifecycle.json` for per-run metrics.

| Reliability | Policy | All properties at end /12 | All original lineages retained /12 | All properties continuously present /12 | Mean autonomous forges | Mean autonomous renewals | Mean imprints harvested |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Equal | Renewal | 0 | 0 | 0 | 0 | 18.75 | 0 |
| Equal | Horizontal | 6 | 0 | 0 | 18.83 | 0 | 45 |
| Equal | Mixed | 10 | 1 | 1 | 3.08 | 35.5 | 9.5 |
| Binding/runic | Renewal | 1 | 1 | 1 | 0 | 23.83 | 0 |
| Binding/runic | Horizontal | 5 | 0 | 0 | 19.92 | 0 | 38.92 |
| Binding/runic | Mixed | 12 | 4 | 4 | 1.75 | 38.75 | 6 |
| Runic focus | Renewal | 11 | 11 | 11 | 0 | 41.5 | 0 |
| Runic focus | Horizontal | 3 | 0 | 0 | 16.5 | 0 | 51.42 |
| Runic focus | Mixed | 12 | 12 | 12 | 0 | 42.67 | 3 |

Initial horizontal controller spread binding work across apprentices and eventually lacked qualified binders even with imprints in inventory. Prioritizing near-complete apprenticeships improved the single-seed horizontal comparison from 2 to 22 successful forges over 240 cycles. This was a scheduling flaw, not a fundamental economic bottleneck. Mixed policy restores lost runic capability in sampled runs. All-failure runs lose advanced capabilities despite retaining basic recovery (minimum population 6–7). The mixed/runic group performs no autonomous forging: its contingency policy exists but was not needed in those trials. Possession is distinct from productive use; the policy does not yet exercise reconstruction, full lineage cultivation alternatives, or explicit civilization objectives. The horizontal and mixed controllers may expend imprints and retire many donors on unsuccessful replacement attempts; opportunity cost and wear are real, but no fully matched economic comparison or statistical dominance claim follows. Equal commitment remains viable in the mixed sample (10/12 endpoint all-property presence); no support here for universally unviable equal mixing. Fixed weights, low target, one scenario, forced-success demonstration and small sample limit interpretation. Local Node CLI execution and full 51-requirement coverage remain unverified.

Next: add objective predicates and actual capability utilization, integrate binding reconstruction and alternate cultivation policies, and compare costs of keeping continuity versus restoring capability across the three fixtures. Do not expand campaign biology or introduce artificial mixing penalties.


## Scenario objective validation (provisional contracts)

`objectives.mjs` defines a selected first-passage objective and a legal focused preparation route for each authored scenario. `objective-experiments.mjs` evaluates three policies per scenario against four reliability profiles and twelve held-out seeds per combination (432 seeded runs), plus three forced-success references and three forced-failure evaluations. Total 438 runs and 29,784 evaluation cycles, excluding preparation. All nine new assertions passed; all 63 preceding assertions and the legal reference sequence passed again. The cumulative 72 assertions are not complete coverage of the 51 GDD requirements. All measured evaluation runs preserve protected recovery, mastery and intervention counts, and reconcile population and actual resource inputs/outputs. The engine now records actual per-cycle resource flow in recovery mode and reconstruction operator evidence. Node CLI execution remains unverified.

Provisional objective predicates:
- Expansion: net population gain >=3 over a rolling twelve-cycle autonomous window. Reference reaches 13 from two with eleven births, no removals, no specialist discovery, at tick 12.
- Conservation: rolling 30 cycles with minimum population >=3, no net population loss, at least four reconstruction births accounting for >=half of births, at least one retirement, and nondecreasing material inventory. Reference at tick 36 reaches nine from six, six reconstruction births out of eleven births, one retirement, seven reclamations and +3 material. Only binding retirement/forging mastery is needed in the focused setup. Material reclamation and retirement are actual material sources; the predicate does not distinguish individual input provenance.
- Continuity: selected original runic lineage preserves binding qualification through at least two autonomous renewals and subsequently uses it in successful forging. Reference reaches tick 37 with three renewals and one qualified forge. The selected lineage is fixed to ID 1 in this fixture-level evaluator; player-facing selection remains to be implemented. Focused setup demonstrates thermal retirement/forging and self-renewal, not unrelated third-property mastery.

| Profile | Expansion conservative /12 | Conservation reconstruction /12 | Continuity early renewal /12 | Continuity late renewal /12 |
| --- | ---: | ---: | ---: | ---: |
| Equal | 12 | 11 | 12 | 8 |
| Binding focus | 12 | 12 | 12 | 5 |
| Runic focus | 12 | 7 | 12 | 10 |
| Thermal focus | 12 | 5 | 11 | 3 |

All expansion policy/profile groups complete 12/12. Conservative reproduction ends at population 23; thermal-supported conservative reproduction ends at mean 23.83–24.83; ambitious reproduction at mean 6.42–17.58. Growth is measured over a short window and not proof of sustained expansion. The one-birth-per-cycle controller is a throughput restriction and may mask thermal advantages. Conservation direct and basic controls maintain populations near the reconstruction strategy but do not complete its selected objective. In binding focus, reconstruction consumes mean 34.5 remains, 128.42 mana and 50.67 material over 90 cycles versus basic 32 remains, 124 mana and zero material; final means 9.58 versus 9 workers. Reconstruction is not shown to save scarce remains in this fixture. All conservation groups have positive remains drift; scarcity is not economically binding at these policy targets. The predicate tests actual reconstruction use, not proof of superior material efficiency. Continuity horizontal replacement fails the selected lineage objective, as required, despite its other productive accomplishments. Early renewal (integrity <=23) spends considerably more than late renewal (<=7): runic focus mean 35.17 material and 136.5 mana versus 15.5 and 102.83, with 12/12 versus 10/12 completions. This is a real cost/reliability trade-off, but supply is still ample. First completion is a bounded historical accomplishment, not permanent success; costs refer to entire evaluation horizons, not to completion time.

Preparation is legal with existing fixture supplies and forced successful stochastic demonstrations, not evidence of reliable discovery. This experiment uses the normal positive baseline mana supplies. All-failure evaluations fail the selected objectives while retaining protected civilization viability. Comparisons in Conservation and Continuity share the focused prepared checkpoint even for basic/alternative controls; comparisons are not independently cost-optimized reference paths. Equal commitments remain strong in every focused policy; no evidence of generally unviable indiscriminate mixing. Profiles are provisional fixed weights, not real architecture coupling. No UI, objective selection persistence, history rewards, Genesis milestone implementation, completed whole-game balancing, all-objective cross-fixture matrix or full deterministic comparison variant yet.

Next gate: improve the economy, rather than make objective predicates harder to satisfy. In particular, constrain effective remains throughput and distinguish material recovery from direct animation enough to test whether reconstruction actually conserves a binding input, compare economic cost per completed objective including preparation and failure, and assess early/late renewal under limited supply. Then evaluate matched fixed-recipe/lifecycle/inheritance alternatives and minimum viable UI. See `results-objectives.json` for all raw results.


## Constrained remains throughput and material recycling

`scarcity.mjs` varies the remains extraction interval (one unit every 1, 3, 6 or 9 cycles in Conservation) without changing recipes, reliability probabilities or the previously defined objective predicate. Periodic source output is an opt-in experimental override, not a new accepted final rate. Source output arrives at the end of the cycle. The productive recovery witness now checks exact extraction phase; for a fresh form, the worst-case time to obtain remains and gather the necessary mana plus work wear must fit within its lifetime. Invalid cadence configurations are rejected at enable time. The argument is limited to the existing admitted productive-mode controller assumptions, not arbitrary imported states or a full game economy.

Eight new assertions passed; all 72 prior assertions and the legal reference sequence passed again. 192 seeded runs (four intervals × four policies × 12 seeds), four forced-failure runs and one 600-cycle combined zero-passive-mana/delayed-remains stress run total 197 runs and 36,216 evaluation cycles, excluding the legal preparation sequence. All reconcile actual resource/population flows and retain protected recovery. The combined stress run retains one worker at the endpoint, with 21 conservative births and 41 ambient services. This is evidence for recovery under tested constrained supplies, not a general proof for all economic configurations.

Matched policies branch from a seven-cycle legal binding demonstration/reconstruction setup with forced stochastic success; direct-independent control starts at the original fixture without setup. All end at tick 187, target ten workers. No arbitrary cap is reached. Mean population over the final 90 cycles:

| Extraction interval | Direct (matched) | Direct (independent) | Recycling | Recycling + reclamation |
| --- | ---: | ---: | ---: | ---: |
| 1 | 9.67 | 9.67 | 9.57 | 9.61 |
| 3 | 9.67 | 9.67 | 9.57 | 9.58 |
| 6 | 4.83 | 4.83 | 7.89 | 7.98 |
| 9 | 3.22 | 3.22 | 5.49 | 5.49 |

At interval 1, direct matched spends 62 remains, 258 mana and six material including setup; recycling spends 41.33 remains, 275.33 mana and 63 material gross, including recovered material used again. The independent direct control spends 67 remains, 268 mana and zero material. At interval 6, matched direct spends 34 remains, 146 mana, six material versus recycling 33.75 remains, 232.75 mana, 56 material. At interval 9, both spend 23 remains, with recycling supporting a larger workforce at greater mana/material throughput. The result is real conditional advantage, not a blanket efficiency increase. Late stock drift remains near zero for remains at intervals 6 and 9, but some material drift is negative; finite late-window populations do not establish indefinite specialist sustainability.

Conservation predicate is achieved by recycling plus reclamation in 12/12 trials at intervals 1 and 3; zero trials at intervals 6 and 9. Retirement-only recycling did not meet the full reconstruction-share predicate at any tested cadence, even though it reduced raw consumption or increased workforce. Mean preparation-inclusive gross costs conditional on objective completion for the combined policy: interval 1, 12.67 remains, 26.17 material, 56.25 mana; interval 3, 12.75 remains, 26.17 material, 63.25 mana. Failed runs are not included in these conditional completion means. Material units are not interchangeable with remains. The stronger constraint currently makes the advertised objective unreachable under the tested policies; do not adopt those rates as a final fixture or weaken the predicate to manufacture success. Objective reachability requires further policy or mechanic validation. No claim of all possible strategies failing.

Limitations: only Conservation with binding-focused reliability, 12 seeds per group, provisional interval override and controller staffing target; stochastic setup is forced successful; no new evidence for Continuity under scarce material, Expansion under constrained energy, or general commitment diversity. Node CLI remains unverified. All 80 experimental assertions do not map one-to-one onto 51 GDD requirements. Next: examine bottlenecks in the reconstruction-heavy policy and compare Continuity early/late renewal under scarce material, with preparation-inclusive costs, before fixing scenario balance or starting the matched rule-variant comparison. Raw results in `results-scarcity.json`.

## Final headless closure evidence

- Session boundary: `session.mjs`, `session-experiments.mjs` — 16 checks including deterministic public objective references for all six advertised starts, validated replay, corruption rejection, selected objective/policy/artifact persistence, exposed collapse and founding.
- Conservation follow-up: `conservation-experiments.mjs` — 5 checks, 194 runs and 35,256 evaluation cycles. Material-first reclamation policy resolves the earlier unchanged-objective blocker: 16/16 at interval six, both target-ten and target-seven variants, with independent direct late workforce 4.83 versus 6.63/6.61. Deterministic reference reaches objective tick 37, costs 9 remains, 24 material, 47 mana including preparation. At interval nine material-first completes 14/16 and focused 12/16; not the advertised constrained configuration.
- Constraint follow-up: `constraint-experiments.mjs` — 6 checks, 292 runs and 19,812 evaluation cycles. Scarce-energy Expansion thermal policy ends at mean 24.25 workers vs basic 20, 76.44 vs 112 successful work cycles, 36.19 vs 22 remains spent. Both complete 16/16. This is short opening evidence, not indefinite thermal succession. Moderate Continuity raw interval four: early/middle/late complete 10/14/10 out of 16, consume mean 35.88/25.88/21.63 material including preparation, and maintain mean populations 4.23/5.81/6.09. Strong interval eight early renewal sees zero material mean 33 cycles and completes 5/16; late completes 1/16 at lower cost. Moderate candidate is advertised; stronger cases stress tests. Costs conditional on successful completion exclude unsuccessful trials, gross evaluation costs include failures.
- Matched comparison: `comparison-experiments.mjs` — 6 checks, 27 paths. A skips donor cultivation; B/C consume actual qualified donor, equal costs/work/time through successor construction, C alone yields functional specialist use. Fixed recipe costs and donor loss differ intentionally, no human preference claim.
- Architecture reliability: `architecture-experiments.mjs` — 5 checks, 97 evaluations (48 lifecycle, 48 objective, one forced-failure). Legal cultivation changes runic support 1 to 0.5 and modeled probability 0.94 to 0.59 without changing runic actor history. Architecture mixed endpoint all properties 15/16 versus horizontal 8/16 and renewal 0/16; none of these groups continuously maintained all properties across all 240 cycles. Focused objectives Expansion/Conservation/Continuity 16/16, 16/16, 15/16. Optional model, not universal superiority or proof of unviable equal commitment.
- Capability access: `capability-experiments.mjs` — 5 checks, all 18 legal public scenario/configuration/property paths, actual matched retirement vs renewal outcomes, property-changing renewal, conflict rejection and depleted founder source-flow test on all six configurations.
- Contract audit: `contract-experiments.mjs` — 10 checks; reassignment, rollback, terminal rejection, compatible replacement, idempotent mastery, equivalent manual/auto outputs, 13 autonomous hybrid retirements and 12 forges, regression/equilibrium/growth, waiting without discovery, architecture-mode replay.
- Final native Node regression: `results-headless-regression.json`, `acceptance-map.json`, `run-tests.mjs`. 133/133 assertions; legal reference PASS. All 47 headless requirements trace to executable evidence; proof/interpretation limits explicitly documented. No UI or campaign expansion.

## Revision 2 closure

The first closure was reopened by user request. New suites: `robustness-experiments.mjs` (13), `preparation-experiments.mjs` (3), `portfolio-experiments.mjs` (4), `sensitivity-experiments.mjs` (5). All 25 new and 133 prior assertions passed together under native Node; reference and revised evidence-map audit passed. `results-headless-regression.json` records current code commit and workflow, and the four new result files contain raw evidence. Cooperative certificate and schema-2 exposure provenance replace the prior narrow assessment; explicitly conditional recovery does not imply guaranteed survival. Extended comparisons expose and resolve self-support starvation and preparation cost assumptions; unselective early all-affinity maintenance is conditionally operationally unviable without arbitrary penalties. Parameter sampling identifies fragile combined conditions; the original named candidates remain provisional. [Full evidence and limits](../docs/Headless%20Robustness%20Review.md). Next phase is minimal interface; no interface or campaign changes made.
