# Development cycle — outcome-led vertical slices

Effective 2026-12-01. Adopted under owner delegation, including the explicit removal of earlier restrictions on requesting owner involvement when it could have a profound positive impact. Governing Game Design, Technical Contract and AE1–AE13 remain authoritative. This policy changes development cadence and collaboration, not the approved gameplay requirements.

## Goal

Maximize meaningful playable progress per cycle, not commits, documents, test counts or green runs. Prioritize barriers to a worthwhile uncoached industrial playtest. Develop a mechanic and its player-facing interaction together where practical. Preserve established invariants, meaningful strategic choices and a last verified candidate.

## Repeatable cycle

1. **Select:** choose the highest-impact unmet player outcome or blocking invariant from the existing issue map. Define intended outcome, affected contract, decisive check and material assumptions in the owning issue. Reuse approved plans; detailed planning is reserved for new or changed contracts, high-risk work and consequential irreversible choices.
2. **Build:** implement a complete usable slice (engine, interface and necessary guide/build changes). Extend proven mechanisms before inventing parallel abstractions. Batch related work and avoid unrelated polish or future campaign scope.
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

## Early owner playtest checkpoints

Owner clarification 2026-12-01: do not postpone player feedback until AE1–AE12 are complete. The current integrated candidate is an early orientation checkpoint before substantial scaling work. Offer a pinned playable after each coherent change to the experiential loop (opening, growth curve, first automation, industrial scale, etc.), rather than every implementation commit or technical regression. Use uncoached play, optional save export and the player’s own observations of motivation, legibility and stopping reason. Do not use a mandatory challenge checklist. Pause major experiential redesign when feedback could materially change the direction; technical fixes that do not prejudge feedback remain appropriate. The next substantial scaling slice should be shaped by this early checkpoint, not by benchmark completion. Formal AE13 remains distinct.

## Immediate priorities

- Release-valve core (#43) has a verified v27 implementation, including paid recovery, all three differentiated techniques, macro corrections, dormant stations and active transfer retirement. Keep remaining acceptance gaps explicit, but stop expanding the isolated test matrix without a decisive question. Carry broad recovery comparison into #4 and guide/browser acceptance into #41/#36.
- Owner correction: prioritize the incremental experience (#39/#35/#41): audit actual paid rates, stock capacity, cost curves and node granularity across multiple orders of magnitude; implement compounding growth and meaningful economic soft barriers. Keep comparative benchmarks internal and decouple all timed certificates from player progression. Prestige rationale is intentionally deferred until economy and gameplay are ready.
- Improve unmanaged pure-family industrial progression (#35/#4). Reuse existing actual trajectory evidence: Thermal controller stalled at workshop, Binding and BRB had negative remains in continuity. Separate controller defects from actual economic constraints; implement the smallest meaningful player-facing improvements without required suspension, arbitrary family-count gates or automatic rescue.
- Follow with functional native post-Foundry applications, genuine complementarity and useful earned delegation, then integrated economic/portrait acceptance and pinned release. Reprioritize when actual evidence or valuable owner feedback changes the best next action.

The existing technical exit and human acceptance gates remain in force. This is not authorization to expand into later campaign phases.
