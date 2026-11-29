# D2-05 — owner-approved direction and implementation gates

Status: design direction accepted; implementation pending. Supersedes conflicting rules for the next candidate only. D2-04 remains a pinned historical comparison, not a certified implementation of this contract.

## Interaction and transactions

- Lich selection persists and repeats. Selecting another operation replaces the pending selection, not the current commitment: current operation completes before switching. A blocked selection remains selected and resumes when legally possible. A one-time operation ends when accomplished.
- Stop immediately aborts the current lich operation and clears selection; no output, practical competence or affinity credit, no elapsed-time reversal. Worker assignments continue.
- Owner correction: inputs are reserved at admission, not deducted until completion. Resources are first come, first served: an earlier valid reservation cannot be displaced, a blocked selection has no claim on available stock, and no actor is preempted. Exact simultaneous admissions use lich then ascending worker ID as a deterministic tie-breaker (implementation convention, not a separately approved balance rule). Display total and available stock truthfully. Reservation prevents competing spending; Stop releases the full reservation, without loss. Successful completion consumes reserved inputs and grants outputs/history atomically. Failure, interruptions and risky developmental trials require an explicit separately specified outcome contract; do not assume the earlier paid-at-start rule or implement free risk rerolls.
- Progress inside the active action button (and appropriate worker allocation row); no separate action queue. Unselected actions retain their ordinary content and position; communicate actual queued selection without rewriting unrelated buttons.
- New servants begin their basic assignment automatically. Group by functional capability rather than quantitative durability or quality. Remove separate reinforced category; exact replacement recipe and quality effects remain provisional.
- First servants collect remains; only lich draws mana and animates initially. No premature autonomous energy or reproduction, hidden birth targets, passive income or manual routine worker actions.

## Work-based deterioration, study and apprenticeship (owner accepted)

- Remove all passive elapsed-time integrity loss. Physical wear is caused by actual physical productive labor. Idle time confers neither wear nor history. No incentive to rest as a progression mechanic. Keep integrity, wear, terminal limits and meaningful transformations; specify paid failure/interrupt wear separately.
- Study uses productive capacity, produces no ordinary resources and does not incur physical wear. Develop theoretical knowledge and adaptive affinity within genuinely discovered domains. No practical demonstration or successful productive competence granted by study alone.
- Apprenticeship occupies mentor and learner capacity; transmits bounded domain knowledge without duplicating mentor achievements, lineage or physical architecture. Theoretical instruction is wear-free. Actual hands-on practice remains productive work and incurs its normal wear and costs.
- Knowledge and competence are distinct from physical capability; a knowledgeable servant still needs appropriate architecture/transformation to perform a new operation.
- Experienced physically worn servants can become mentors, converting accumulated value into developmental progress rather than incentivizing idle preservation. A terminal destroyed form cannot teach; specify terminal threshold and any nonphysical continuity explicitly.
- Study and teaching must have useful opportunity costs, diminishing returns or bounded domain depth; no infinite idle mastery, zero-cost history exploit or duplicated productive achievements. Exact rates, eligibility, mentor capacity and transfer rules require deterministic specification and tests.
- Preserve individual provenance internally; show aggregate allocations, expose individual choices when consequential. Progressive disclosure: do not reveal every study/lineage/affinity control at first birth.

## Core objective

Test a real history-dependent developmental decision now rather than another production-only loop. At least one complete reachable path where productive history changes available transformation or knowledge transmission, and at least two viable competing uses of a servant's capacity. History is not merely a resource multiplier. Follow the approved dynamic productive history amendment; distinguish theoretical knowledge, successful practical competence, current orientation, architecture and lineage.

Rebalance remains around competing uses and reduced redundant labor. Evaluate economy under sticky lich actions and automatic assignment before locking rates. No new named workforce class unless it changes functional capabilities. No new campaign systems.

## Acceptance gates

1. Deterministic sticky selection, deferred switch, stop, reservation/consumption accounting, overlapping actor operations, blocked resumption, one-shot completion, save/replay and stable button positions. Stop releases all reserved inputs without credit. No resource duplication or overspending.
2. Default basic assignment at birth; accurate assigned/available counts; no hidden production, early worker animation/mana, or duplicate quality categories. Actual wear without passive decay; long idle does not degrade integrity. At technical population cap, recovery must not rely on spontaneous expiry; demonstrate a legal productive release or transformation path. Revalidate lich-led recovery and eventual autonomous guarantee separately.
3. Study and mentorship occupy real slots, produce bounded knowledge/affinity with no physical wear; distinguish practical mastery, theoretical credit, history transfer and architecture. Verify no duplication, no idle gains, no unsupported operations.
4. Demonstrate at least one legal history-driven lifecycle/developmental choice with visible consequences and competing use of capacity; test balance against conventional expansion, idle study and transient ratio cycling. Numeric calibration provisional until human retest.
5. Native/headless and portrait browser verification, reproducible standalone artifact, replayable record including selections, switches, cancellations, reservations, knowledge, practical history, wear and disclosures. Human D-R exit remains separate.

D2-04 feedback also identifies excess remains, repeated manual lich commands, indistinct reinforced workers and insufficient genre subversion. Preserve prior save compatibility only where semantics actually match; use versioned rejection for incompatible saves. No claim of implementation in this document.
