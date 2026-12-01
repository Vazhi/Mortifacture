# Development work packages — issue-planning handoff

This is a proposed issue topology and dependency map, not newly created issues or approved numeric designs. Next issue reorganization should reconcile existing issue bodies with [Game Design](Game%20Design.md), [Current Phase](Current%20Phase.md) and [Technical Contract](Technical%20Contract.md). All old issue numbers are traceability references; do not inherit conflicting historical instructions. No issue is closed by documentation alone.

Every implementation issue begins with **a detailed implementation and verification plan**: purpose, governing GD/TC/AE IDs, dependencies, exact acceptance and failure conditions, migration/compatibility, scope exclusions, test fixtures, balance hypotheses and evidence. Plan before code. Keep each package independently verifiable, split genuine dependencies, preserve results and record blockers. Existing component evidence can satisfy parts of a package, never substitute for integrated gate acceptance.

| Package | Current status / planning target | Dependencies | Gates | Existing issues to reconcile |
|---|---|---|---|---|
| WP-00 Authority and backlog | Docs consolidated; organize issue hierarchy, replace conflicting active text, map evidence and scope | None | AE1 | #1–#21, #27, #31–#36 as applicable |
| WP-01 Productive investment audit | Enumerate every terminal cap, classify legitimate boundaries, design repeatable upgrade/capacity alternatives and diminishing returns; preserve cost and numeric integrity | WP-00 | AE3, AE7 | #4, #27, #34, #36 |
| WP-02 Runic depth and preservation | Paid stabilization, templates/refinement, selective inheritance, lineage economics and sustained productive applications; no duplicate discounts | WP-01; coordinate WP-03 | AE3, AE4, AE7 | #2, #4, #34 |
| WP-03 Asymmetric industrial outcome contracts | Specify mandatory scoped outcomes and distinct native solutions; varied workloads, benchmark protocol, cold/mature, stagnation and conditional viability. Pure no foreign dips, hybrid complementarity, three-family natural emergence first | WP-00; coordinate WP-01/02 | AE5, AE10 | #1, #4, #9, #19, #20, #35 |
| WP-04 Thermal intensity and scaling | Meaningful transformative/batch applications, paid parallel pressure chambers, indefinite development, mature/cold economics | WP-01/03 | AE3, AE4, AE7 | #8, #10–#15, #33 |
| WP-05 Binding coordination and scaling | Independent service/relay endpoint expansion, multiple inputs and destinations, active network value, actual condensation/delivery, maintenance/claim fairness | WP-01/03 | AE2, AE3, AE4, AE7 | #4, #32 |
| WP-06 Complementarity and lifecycle | Real integrated capabilities, early/mature retirement, reconstruction, dependency loss, bounded salvage, compare pure vs foreign dip, natural then engineered three-family paths only if needed | WP-02–05 | AE5, AE6, AE10 | #9, #19, #20, #35 |
| WP-07 Scheduler/containment correctness | Preserve proven native mechanics; test pending/mature substrate-only loss, simultaneous competing gross payments and expansion, macro cohorts, deterministic event/partition/replay, claims/cancel/source boundaries | WP-00; continuous dependency for WP-01–06 | AE2, AE7, AE12 | #10, #11, #12, #13, #15, #16, #27, #31, #36 |
| WP-08 Strategic management | Earned useful higher-level controls, demand, priorities, reserve/pressure/relay policies, actual freed time and understandable blocked state; optional forecast/ratio tools only if useful | WP-03, WP-07 | AE8, AE11 | #1, #5, #31 |
| WP-09 Voluntary risk and recovery | Specify actual commitments, failure/settlement, protection domain vs advancement, explicit exposure and lawful recovery; deterministic first, stochastic optional deferred unless justified | WP-03, WP-07 | AE9 | #8, #20, #21 |
| WP-10 Integrated economic acceptance | Multi-stage matched trajectories, costs, late net flows, pure/hybrid/generalist, static triple, Hell Road, temporary dips, parameter sensitivity; identify and repair blockers in responsible packages | WP-01–09 | AE2–AE10 | #4, #9, #27, #32–#35 |
| WP-11 Playable integration | Consolidate authoritative candidate UI, objective direct remedies, clear research/empowerment, fixed navigation, disclosure, completion feedback, explicit construction and policy controls; no forced unrelated selection; versions and saves | WP-07–10 | AE11 | #1, #3, #5–#7, #14, #19–#21, #36 |
| WP-12 Technical release and handoff | Native/legacy/browser regression, macro/persistence, pinned build/guide/record/evidence map, no known technical blockers | WP-10/11 | AE12 | #14, #16, #36 |
| WP-13 Human checkpoint | Actual owner uncoached playtest, analyze records and decide revisions, then resume broader Phase D comparisons | WP-12; human required | AE13 | #1–#8, #21 and other human-dependent scope |

### Proposed decomposition principles
WP-01 and WP-03 are cross-cutting contracts; WP-02 may plan concurrently but implementation should reference both. WP-07 is continuous verification, not a blanket moratorium. Avoid duplicate issues for existing implementation, reopen only failed or affected requirements. Distinguish parent outcomes from implementation tasks and technical/human gate status. Remove issue-body mandates inconsistent with GD-03/GD-04/GD-06 rather than append contradictory instructions. Preserve issue history and links as historical evidence. Do not close broader parent issues on a passing narrow test.

### Deferred planning boundaries
World reconstruction (GD-08): future state and provenance contract, physical transformations and real feedback; no full simulation now.
Genesis/biology (GD-09): future adoption, self-reproduction, environmental viability and inheritance contract; no proxy guard-only milestone.
Civilization attempts/epochs (GD-10): future retention and anti-farming contract, first-attempt comparison, substantive Golden Age and collapse mechanism; no premature reset reward economy.
Future work should receive its own phase-specific design, definition of done and issue packages when ready. Do not make these current-phase dependencies except for explicitly required extensibility/provenance.
