# D2-07 — Civilization Awakening candidate

Status: scoped technical implementation; human test not completed. Candidate build `3d9919c08040213c7c47db7f5b2a7556b5a618a7`; [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/3d9919c08040213c7c47db7f5b2a7556b5a618a7/prototype/web/mortifacture-D2-07.html); [portrait workflow](https://github.com/Vazhi/Mortifacture/actions/runs/46329829563); [full native regression](https://github.com/Vazhi/Mortifacture/actions/runs/46329829577). D2-06 retained unchanged as a historical comparison.

## Implemented scope and design conventions

The separately versioned civilization kernel preserves the D2-06 origin, sticky lich actions, completion-time accounting, immediate individual reassignment, work-based wear, study and paired apprenticeship, automatic minimum-surplus one-shot sacrifice and paid individual construction. It accumulates civilization-wide completion counts, standardized effort, permanent capped per-operation depth and adaptive orientation. Orientation is weighted from the last 24 distinct completion timestamps (same-time completions share a sample), not from the living population. Successful paired teaching contributes once per completed pair to civilization history; both participants retain appropriate private knowledge/experience. Neither idle time, interruption nor loss of a worker erases or fabricates civilization credit. A discovered Binding insight enables a 20-point initial-integrity bonus at >=55% Binding with requisite depth, snapshotted at admission; baseline and durable recipes remain available. Binding extraction discovery combines civilization depth and an eligible physical donor. Thresholds are calibration choices, not final design.

### First major milestone: Binding foundry

A real refiner must be forged and must demonstrate independent refinement. Civilizational history must include four collection cycles and two study/teaching cycles, a forge and two refinements; a living demonstrated refiner is required to admit the foundry. Lich construction costs 4 remains + 4 mana + 2 material, 6 seconds. Upon completion existing individual commitments drain without new admissions, then cohorts start; no stock, history, population or competence is gifted at migration. A completed foundry is irreversible within a save. This is the only implemented scale-enabling route. The refiner is an intentionally minor capability in this candidate; the foundry is the first major breakthrough and the point that unlocks ratio targeting. Thermal and Runic major routes remain unimplemented.

### Expansion

Population cohorts retain joint per-member history, integrity, kind and allocation. Identical free cohorts merge; admissions may split cohorts to match actual inputs and capacity. Committed cohort jobs represent an exact integer number of operations and reserve aggregate inputs, with physical wear and production per member at completion. Paired instruction reserves equal counts of mentor and learner. Sacrifice separates one donor, releasing only that member's portion (and one matching partner for teaching). Individual assignment controls are replaced by population allocation percentages and refiner role selection. Lich actions remain available, including paid recovery from zero workers. New ordinary servants can channel 4 mana per 12s, gather 1 remains per 12s or assemble one ordinary servant for 2 remains + 3 mana per 12s. All three wear 8 integrity per completion. Default ordinary allocation is 50/25/25; small-population rounding reserves essential roles and one/two-worker groups can time-share. Study/mentorship remain optional. Manual percentage changes interrupt affected routine commitments, never lich commitments. Automatic ratio policy only reallocates at free boundaries.

The population limit is an experimental technical bound of 1,000,000. A bounded arithmetic and log retention strategy for very long runs remains open. Counts are actual integer population, not a direct multiplier on production. Cohorts preserve current joint attributes but do not maintain an individually addressable genealogy for every post-transition worker.

### Strategic Direction

Select a target ratio and explicitly enable. The policy searches integer allocations of collection, channeling and assembly that can pay steady-state inputs, with a minimum 10% assembly allocation, selecting the closest estimated composition then greatest assembly share. A fixed 3-percentage-point tolerance determines target status. Manual mode can be restored. The forecast is conditional on the modeled ordinary production mix, not a proof of reachability under every stock, lich action, cohort condition or refiner role. Study and mentoring are not automatically optimized yet. Excess resource production and fully demand-aware policy are unresolved; refiner assignment remains manual. Extreme ratios outside the modeled range are reported rather than directly achieved.

## Scoped tests

10/10 direct headless checks passed and the scoped native Node CI step passed. Verified origin, canceled credit and wear, minor vs major gating, paid migration, population conservation and growth, policy constraints, deterministic replay/partition, single cohort donor, scale and tested reachable targets. At 182s in the scripted route the phase transitioned. Population after 0, 1, 2, 3, 4, 5, 6 minutes of expansion: 4, 8, 22, 51, 118, 281, 671. The six-minute trace ended with 33 cohorts, 1,299 mana and 281 remains. A separate 13-minute trace reached 293,272 living workers in 35 cohorts (33 jobs, 6,428 events). This demonstrates short-run aggregation, not indefinite scalability.

Eight-minute target tests from matched initial expansion:
| Requested Thermal | Actual Thermal | Population |
|---|---:|---:|
| 45% | 45.19% | 898 |
| 55% | 55.03% | 206 |
| 65% | 65.63% | 334 |
| 75% | 75.88% | 14 |

These are scripted model results, not optimized strategies or human preference. The 75% route slowed dramatically; some reachable orientations sacrifice growth. Prior allocation initially caused small-population starvation; corrected by retaining essential roles under integer rounding. Refiner mode now preserves an unambiguous pre-transition assignment; cohort study prioritizes experienced eligible forms. These corrections are included in the pinned build.

## Acceptance still open

- Complete Thermal/Runic/hybrid routes, matched viable major-breakthrough comparisons, strategic complementarity and sustained specialization versus transient cycling.
- Formal cross-resolution/cohort equivalence against an independent individual oracle, broader recovery and stress tests (including large mixed mentor populations and very long saves), demand-aware policy, technical cap behavior, and voluntary risky developmental experiments.
- Native full regression and portrait acceptance tracked by the links above. Physical Android device and uncoached human progression remain unverified until owner testing.
- Full D-R is not complete; no campaign or Genesis guarantee changes.

The save version is `awakening-civilization-1`, isolated from D2-05/D2-06. Start fresh. For a natural owner playtest, record opening comprehension, why history matters, whether the major transition feels earned, how population-scale controls work, and whether growth and targeting create worthwhile decisions. Export the record on stopping. No prescribed route is necessary.
