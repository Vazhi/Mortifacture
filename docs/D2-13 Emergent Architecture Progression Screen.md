# D2-13 emergent architecture progression — first quantitative screen

## Owner-approved correction
Supersedes the explicit advancementConflict rule in PR #22 and earlier global admission limit. Each breakpoint retains one architecture until deliberately abandoned. Three-family commissioning is allowed, and further advancement must be determined by actual productive constraints, not family count. A third method can occasionally succeed through exceptional investment; sustained progression should become substantially less practical. Pure and two-family strategies should be comparably viable through different strengths. Underprepared failure remains voluntary and meaningful (#21). Do not use generic family-count penalties, arbitrary ratio edits or compulsory tutorials.

## Model
Run prototype/planning/emergent-architecture-screen.mjs using Node. Normalized continuous fractional batch flow per abstract tick; not real seconds or native game. Three lines use shared mana/remains, generate matching physical output, reclaim at 80% to common investment capital. Thermal upgrades raise output and fuel, Binding adds throughput, Runic improves input efficiency/yield; every actual upgrade pays capital/mana/remains, escalating cost. First retained breakpoint improves yield, second reduces input cost, third adds throughput, applied to the particular commissioned line. These are provisional functional variables, not finalized recipes. Fixed external supplies across eight scenarios; nine investment policies, three possible downstream matching product choices. Three selected milestones followed by three higher workloads, no additional commissioning in projection. Same policies searched for each path. No family-count check in simulation. Baseline goals 12/36/108/324/972/2916, horizon 1800 ticks. No claim this models full civilization lifecycle, actual worker scheduling, storage, station constraints, every adaptive strategy, or real hybrid synergy.

Initial allocation failed because all stock was consumed in production before commissioning; corrected policy pays commissioning/upgrade before production and voluntarily holds back supplies. Baseline results from corrected model; recovery compares identical stage-three state, searches continuation policies on both keep and abandon paths. Retirement destroys all productive levels of the abandoned family in all-distinct case as a provisional loss proxy, not an approved asset ledger. Replacement must generate matching output and pay commissioning fees; no salvage. Actual paid dependent assets may be quite different. No proof of optimality beyond searched policy space.

## Results (normalized ticks to complete six goals, best tested route per class)
| Economy | Pure | Two-family | Three-family |
|---|---:|---:|---:|
| Balanced |339|455|546|
| Mana scarce |630|667|878|
| Remains scarce |560|551|622|
| Both scarce |659|750|991|
| Mana abundant |313|321|485|
| Remains abundant |324|435|498|
| Parallel |247|243|394|
| Asymmetric |449|573|643|

216/216 finish. Best three-family route is 13–62% slower than best compatible route in all eight economies; some triple routes outperform weaker pure/hybrid routes. Third breakthrough reachable in every case, so not yet a sufficiently strong late-game soft lock. Pure/hybrid parity also not established (pure often best). RRR can choose non-Runic later output; no additional imprints in projection. Cannot equate these results with balance of architecture-specific gameplay.

Identical checkpoint recovery: 46/48 faster after optimized paid restructuring, 2/48 slower. Balanced BTR 860 -> 548 ticks, TBR 588 -> 589, demonstrating context-dependent opportunity cost. Exact initial state held fixed, later policies searched symmetrically. Hypothetical loss proxy and planner hindsight limit conclusions.

Sensitivity: weaker and stronger functional gains both 216/216 finish; stronger gains yield effectively tied best triple/compatible in remains-scarce economy (rounded percent gap 0). Steeper goal growth (12/48/192/768/3072/12288) within same 1800 horizon: 8/24 pure, 41/144 hybrid, 13/48 triple finish. All three groups fail entirely in three scarce economies. Finite observation horizon is not proof of permanent impossibility. Merely raising requirements is rejected as a solution.

## Implementation consequence
Do not merge PR #22's explicit family-count advancement check as the intended design. It remains only in the isolated historical candidate while actual replacement is developed; existing per-breakpoint retention/retirement ledger and station dependency behavior remain valuable. No gameplay changes in this screen. The previous CI at 811c14d succeeded; planning files do not imply native implementation of emergent barriers.

Next task: build native economy experiments for Binding and Runic Transmutation and their concrete upstream/downstream feedback (actual productive participation, inherited efficiency, energy recovery, usable components). Simulate resource producer growth funded by paid output, competing finite station/worker/lich capacity and escalating stage-specific throughput/duration/efficiency challenges, rather than fixed external supply and universal increasing component thresholds. Hybrid complementarity must arise through actual exchanged inputs or shared bottlenecks; avoid generic pair multipliers. Compare all 27 paths under matched initial economies and adaptive policies, test multiple subsequent milestones, explicit costly retirement based on actual assets, and verify pure/two-family comparable viability and triple opportunity-cost divergence. Prototype without family-count gate; do not promote until acceptance. No general implementation approval restriction. Numerical recipes and retirement costs remain provisional.