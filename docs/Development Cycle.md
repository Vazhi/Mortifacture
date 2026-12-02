# Development cycle — outcome-led vertical slices

Effective 2026-12-01. Adopted under owner delegation, including the explicit removal of earlier restrictions on requesting owner involvement when it could have a profound positive impact. Governing Game Design, Technical Contract and AE1–AE13 remain authoritative. This policy changes development cadence and collaboration, not the approved gameplay requirements.

## Goal

Maximize meaningful playable progress per cycle, not commits, documents, test counts or green runs. Prioritize barriers to a worthwhile uncoached industrial playtest. Develop a mechanic and its player-facing interaction together where practical. Preserve established invariants, meaningful strategic choices and a last verified candidate.

## Repeatable cycle

1. **Select:** choose the highest-impact unmet player outcome or blocking invariant from the existing issue map. Define intended outcome, affected contract, decisive check and material assumptions in the owning issue. Reuse approved plans; detailed planning is reserved for new or changed contracts, high-risk work and consequential irreversible choices.
2. **Build:** implement a complete usable slice (engine, interface and necessary guide/build changes). Reuse proven mechanisms when they serve the intended experience; replace inadequate foundations rather than layer compensating features on top. Batch related work and avoid unrelated polish or future campaign scope.
3. **Check:** run the smallest decisive verification under Verification Policy. Extend existing coverage for distinct defects; run economic comparisons only where the result could change a real decision. Preserve adverse outcomes. Reserve full regression and release acceptance for meaningful integration milestones. Use non-Actions execution by default; never trigger or retry hosted CI without explicit owner approval of scope and anticipated runner-minute cost.
4. **Integrate:** commit coherent sources and generated artifact atomically. Record actual evidence, remaining risk and next actionable issue; distinguish implemented, verified, pending and blocked. Update existing issues rather than creating redundant documents, trackers or reports.
5. **Advance:** immediately select the next valuable ready slice. Continue across natural internal boundaries during the current interaction where feasible. A queued test is not a universal blocker: preserve the verified baseline, implement independent work when useful, and avoid cancel/retrigger churn. Do not manufacture work while waiting or claim execution outside the interaction.

## Work in progress and stopping rules

One primary implementation objective, with at most one independent useful slice while genuinely blocked. No indefinite recursively expanding plans, speculative features, repeated audits or paperwork for its own sake. A slice is implemented when its player outcome exists and its affected checks are verified or explicitly pending, with no concealed blocking defect. Acceptance requires actual evidence. An open acceptance item does not prevent independent development. Once representative positive and adverse results establish the next design decision, move forward; carry broad comparative acceptance into WP-10 rather than reopening every package at every tuning change.

After two materially similar failures, diagnose the root cause and change method, use a smaller reproduction or report a bounded blocker. Do not loop, weaken correct assertions or rerun identical failed work without reason.

## Collaboration and decision authority

Owner involvement is an opportunity, not merely a fallback when autonomous work is impossible. Previous instructions to minimize owner involvement, avoid asking until playtest readiness, or prompt only for mandatory approval are superseded wherever consultation could have substantial positive impact.

Proactively seek owner judgment when it can materially improve gameplay direction, expose an overlooked design opportunity, resolve a high-leverage trade-off, prevent major rework, interpret player experience or clarify strategic priorities. This includes early design consultation, prototype feedback, and focused playtests before formal AE13. Do not suppress a valuable question simply because an autonomous choice is possible. Make the expected benefit clear, provide the relevant evidence, present meaningful alternatives and a reasoned recommendation, and ask a focused question. Distinguish optional feedback from a genuinely blocking decision. Continue unrelated approved work when a response is not necessary.

Routine implementation choices, reversible numerical tuning, fixture selection and local test scope remain delegated. Hosted Actions execution is not delegated; obtain explicit approval as required by the Verification Policy. Do not request approval merely to shift responsibility or repeat questions already answered. Ask when expected value of the owner's insight materially exceeds interruption and rework costs, or when a genuine permission/design conflict requires their decision. A human checkpoint is also appropriate when the owner is uniquely positioned to evaluate motivation, clarity or enjoyment. Early feedback does not replace formal uncoached AE13, and automated tests do not prove enjoyment.

At substantive checkpoints report completed playable changes, actual verification, unresolved risks, recommended next steps and whether owner involvement is needed or would be especially valuable. Avoid stopping at each helper, commit or pending CI run.

Owner reaffirmation (2026-12-02): authority to redesign existing mechanics is already delegated. Previously implemented mechanics, approved numerical models, provisional technical contracts and associated test expectations are revisable when they undermine the intended player experience. Preserve governing design principles, actual paid accounting, deterministic simulation/replay, strategic freedom, architectural asymmetry and evidence integrity rather than specific implementations. Substantial refactoring or replacement is permitted, including coordinated redesign of empowerment, mastery, containment and worker operating costs. Explain material assumptions, revise the relevant contract and tests together, and retain historical evidence; no repeated approval for delegated choices. Consult the owner for material changes to governing goals, permission boundaries or high-value experiential decisions. This does not authorize hosted CI, Codex expenditure, campaign scope expansion or acceptance without evidence.

**Depth-first development:** establish the shared economic principles and build one sufficiently deep opening trajectory as a playable exemplar. Use actual player experience and paid economic evidence to refine the common foundation before exhaustive architectural permutations. Extend Binding, Runic and complementary routes without treating the exemplar as the only solution. Preserve integrated acceptance obligations; defer broad route matrices until the core loop warrants them. Measure growth, repeated preparation, useful resource value, affordable gains, meaningful difficulty, earned automation, asymmetry and engagement; correctness or shortest completion alone is not success.

## Early owner playtest checkpoints

Owner clarification 2026-12-01: do not postpone player feedback until AE1–AE12 are complete. The current integrated candidate is an early orientation checkpoint before substantial scaling work. Offer a pinned playable after each coherent change to the experiential loop (opening, growth curve, first automation, industrial scale, etc.), rather than every implementation commit or technical regression. Use uncoached play, optional save export and the player’s own observations of motivation, legibility and stopping reason. Do not use a mandatory challenge checklist. Pause major experiential redesign when feedback could materially change the direction; technical fixes that do not prejudge feedback remain appropriate. The next substantial scaling slice should be shaped by this early checkpoint, not by benchmark completion. Formal AE13 remains distinct.

## Immediate priorities

Schema 52 developmental run through Foundry exported and analyzed ([#42](https://github.com/Vazhi/Mortifacture/issues/42)); retain [pinned build](https://github.com/Vazhi/Mortifacture/commit/c9db44294d4cf76dfd2851533504d84d8fbfa3c1). Owner approved cascading incremental growth and asymmetric industrialization after this checkpoint. See GD-02–04 and Current Phase.

- Prioritize early economic agency, repeatable paid lich/worker/infrastructure investment, useful surplus, escalating requirements, visible large numbers and cascading preparation (#39/#46/#35).
- Integrate visual-first state, sticky help, neutral attempts and actual Thermal pulsed output (#41/#33); initial Conduction crystal-free, later concentration and fueled adaptations. Develop real Assembly and asymmetric industrialization outcomes with Binding/Runic alternatives.
- Evaluate actual investment cycles and scale, time and action counts, changing bottlenecks, engagement, risk, native/complementary routes and capital lifecycle (#4/#37). Do not optimize away productive repetition or introduce mandatory tutorial/certification gates.
- Preserve native correctness continuously; repeat uncoached developmental checkpoints for coherent experiential changes, not every commit. Browser/device and persistence checks using permitted non-Actions resources; hosted CI requires explicit permission, Codex emergency reserve only.

AE1–AE13 remain in force. Future recovery and prestige (#47/#48) recorded, not current implementation dependencies. This documentation update does not change gameplay or authorize CI.
