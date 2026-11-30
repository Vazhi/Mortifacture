# D2-13 — Thermal downstream demand and investment comparison

## Scope and reproducibility

Implements player-selectable reaction chamber connection to refinement or assembly (one lane), optional absolute material-stock target suppressing only refinement boosts, and immutable in-flight connection/charge quotes. Assembly cannot consume pressure fuel without a queued productive construction job. General storage capacity is not the throttle. Native candidate save schema is now awakening-conversion-3; no migration of earlier isolated candidate journals or changes to existing playable artifacts. No changes to pressure speed, capital or fuel coefficients were made to manufacture favorable results.

Run `node prototype/thermal-downstream-benchmark.mjs` against the candidate branch. The pinned kernel/test source commit is 07de1bae83004bb5371afb709d17f232800d9571. Full measured rows are saved in `prototype/planning/thermal-downstream-benchmark.json`. All 46 terminal states passed exact journal replay, population conservation and per-resource paid-stock reconciliation. The 17 conversion regression groups passed in an isolated pure-JavaScript runtime, including all 27 prior reachability/recovery classifications. This is not a human playtest.

## 20-refiner workload: five retained architecture sequences

A trained Foundry checkpoint per sequence, paused until containment stabilizes, buys the lattice before the shared benchmark origin. Prepared equipment branches buy furnace and chamber and produce nine crystals with actual manual work, then queue 20 refiners. Ordinary branch buys neither. The off/burst/sustain matched equipped branches share preparation. All policies use actual worker scheduling; no stock injection. 120s operation results:

| Sequence | Ordinary | Equipped off | Refine burst | Refine sustain | Assembly burst | Assembly sustain |
|---|---:|---:|---:|---:|---:|---:|
| TTT | 8 | 8 | 8 | 8 | 8 | 9 |
| RRR | 11 | 11 | 11 | 11 | 14 | 17 |
| BBB | 5 | 6 | 6 | 5 | 8 | 12 |
| TTB | 6 | 8 | 8 | 5 | 6 | 9 |
| TRT | 6 | 6 | 6 | 6 | 6 | 9 |

Sustained assembly improves completed construction versus matched equipped-off in each tested sequence. Refinement pressure does not. At an equal 120s total time from the unprepared origin, ordinary/assembly-sustain completions are TTT 8/7, RRR 11/14, BBB 5/10, TTB 6/9, TRT 6/6. Preparation costs and time matter. The routes differ in starting workers, stock, grades and recipes; these are within-route controlled comparisons, not an architecture ranking. Sustain uses a finite nine-crystal starting stock in this first experiment, not perpetual fuel supply.

## 40-refiner workload: pure Thermal, 300s operating horizon

Without controls, ordinary completes 8, equipped-off 8, assembly pressure 9; material losses respectively 1392/1339/1328 over the operating window. The system largely consumes mana in refining already surplus material. Prioritize assembler (2) and use existing suspension commands at material <=8 (resume) and >=24 (suspend), sampled every 2 seconds by benchmark controller. This is a reproducible external play policy using existing commands, not a newly implemented in-game automation. It does cancel some admitted work; record interruptions. For replenishment, invoke three-crystal compression when total crystals <=4, available mana >=32, queue remains, and lich idle; actual time, resources and failed jobs included. Do not confuse this with free Binding delivery or automatic new crystals.

| Managed policy | Prep seconds | Completion seconds after preparation | Total seconds to 40 requested refiners |
|---|---:|---:|---:|
| Ordinary | 0 | 284 | 284 |
| Equipped off | 64 | 296 | 360 |
| Assembly pressure, finite charge | 64 | 253 | 317 |
| Assembly pressure, replenished | 64 | 168.324 | 232.324 |
| Empower assembler once | 6 | 210 | 216 |
| Empower assembler twice | 16 | 180 | 196 |
| Empower assembler three times | 38 | 180 | 218 |
| Develop assembly once | 10 | 256 | 266 |
| Develop assembly twice | 44 | 216 | 260 |
| Expand workshop and build one extra assembler | 18 | 163 | 181 |
| Expand workshop and build two extra assemblers | 66.5 | 148 | 214.5 |
| Ordinary + manual draw when mana low | 0 | 284 | 284 |

Whole completion snapshot (not all 300s) for ordinary versus replenished pressure: gross material spent 40 vs 54; material lost 87 vs 2; gross raw mana spent 320 vs 414, of which pressure branch includes conversion input. Pressure consumes 31 crystals, produces 33, holds 2 at completion. Do not double count raw conversion and later crystal spend as independent economic expenditures. Terminal raw mana 62 vs 30. Pressure branch has 42 failed cycles and two interruptions, ordinary zero failures and 39 interruptions. Preparation includes acquiring unavailable mana through manual draw. Extra permanent assemblers in parallel alternatives are not counted toward requested 40 refiners but all their actual paid costs are included.

## Findings and acceptance boundary

- Functional pressure now serves actual downstream demand, not just a material-production counter. Replenished pressure delivers a measured 18.2% time reduction versus managed ordinary production, including preparation.
- It is not the strongest tested investment: one workshop expansion plus a new assembler and two empowerment levels independently outperform it on total elapsed time. The resource, failure, terminal-stock and permanent-capital trade-offs also differ. No universal optimum, sustained economic dominance, or full strategic balance is established.
- Ordinary production control has a larger effect than pressure. This is evidence for explicitly configurable production reserve policies and later finite Binding delivery, not a reason to silently halt all production at nominal storage capacity. Keep working pressure separate from ordinary storage.
- Consider next pressure applications that increase transformation capability or batch intensity (especially workloads with expensive, concentrated or temporary energy demand), and capital that expands parallel connected chambers with diminishing returns. Test mature-installed and cold-start separately, avoid giving one family a free global multiplier, preserve universal basic access.
- Runic and Binding repeatable investment, fully automatic supply controls, paid parallel chambers, larger integrated economic and architecture-switching tests, and UI remain outstanding. The benchmark deliberately includes only two hybrid sequences. Existing playable artifacts remain unchanged; retain draft status.
