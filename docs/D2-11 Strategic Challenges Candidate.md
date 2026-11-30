# D2-11 — strategic challenges and economic solutions

## Scope and definition of done

Resolve the observed D2-10 playtest blockers across issues #1–#7, while preserving the original D2-10 candidate and historical replay. The owner subsequently clarified that a challenge is a strategic question with recognizable Thermal, Binding or Runic answers; prefer soft economic constraints, accessible remedies and optional guidance over compulsory numerical checklists. This supersedes D2-10's hard mastery thresholds. See [requirement amendment](https://github.com/Vazhi/Mortifacture/commit/5f77b2f3e05020406c25909d27fb08710ae3fb1d).

D2-10 record evidence: 839206 ms, 47 journal commands, 1622 events; 80 final workers (65 collectors, 10 refiners, 2 channelers, 3 assemblers). Prior feedback identified study ambiguity, causal revelation ambiguity, assembly-order overhead, repetitive storage purchases, channeler gating and equivalent power/lineage bonuses. This is one observed session, not evidence of universal player behavior.

## Candidate mechanics (provisional numerical choices)

- New schema `awakening-economy-2`, local UI key `mortifacture-economy-2`. Earlier saves are incompatible; earlier pinned candidates remain available. Preserve scene-first Awakening and paid body restoration.
- Research available immediately after embodiment. 2 mana / 8s per level, two levels only: 1 reveals empowerment and mana containment; 2 reveals lineage architecture. Research is optional for imprint extraction.
- Independent completion of the relevant productive action once reveals its imprint opportunity. Paid extraction still needs one experienced live donor and actual resources: Transmutation 8 mana + 6 remains; Conduction 12 mana + 8 material; Assembly 20 mana + 8 material. No obligatory 30/18/20 cycles, specific counts, research level or reinvestment total. The old facts remain optional guidance, not admission checks. One prior successful work cycle is a functional provenance requirement for experience extraction, not a repeated mastery grind.
- Foundry requires installed workshop, one successfully delegated construction and actual installation cost. This small causal demonstration is retained provisionally because Foundry organizes already demonstrated independent construction. Other former construction targets are optional. Foundry changes individual forms to cohorts, not station/storage capacity.
- Each main challenge shows three labelled answers with consistent color and non-color identity; shared prerequisite research or concentration lattice is explicitly marked as an enabling route rather than falsely labelled as the final solution. Actual history still follows completed effort and two-axis vectors; Runic is complementary architecture/efficiency, not a new currency.
- Build screens request finite delegated quantities; no assembly-order selector and no automatic uncontrolled births. Existing assemblers admit affordable requested work, skip blocked requests, reserve real resources/stations, preserve in-flight commitments across cancellation, and return interrupted commitments to demand. Personal repeated construction remains in Details. Existing paid station capacity persists through Foundry.
- Conduit expands by two stations for each paid expansion; workshop by one. Both available after their respective installations, independent of Foundry.
- Thermal power boosts individual output or assembly speed, costs useful fuel during production, and does not automatically propagate. Runic paid lineage changes inherited template, future construction cost, and applicable productive input/fuel cost; successors inherit architecture, not individual power or mastery credit. User may target the relevant worker architecture. One productive cycle in the current generation and an actual useful improvement qualify lineage. Max levels are prototype bounds, not unrelated progression requirements.
- Container primary price is ceil(12 × 1.7^previous expansions), with additional material surcharge for physical storage. Prior capacity persists. No automatic storage grant per worker at Foundry. Concentration lattice immediately available after Transmutation, no prerequisite purchases; each conversion costs four raw resources and yields one dense unit (separate bounded store, 4 raw equivalents accepted by container expansion). No reverse conversion or free raw credit.
- Binding reservoir projects pay 12 mana + 4 remains + 3 material per 4s increment; required increments ceil(10 × 1.5^previous reservoirs). Completed reservoir adds 96 mana, 96 remains and 48 material capacity. Stop cancels current unpaid commitment; completed installments persist. One selected project completes then stops repeating; no fallback authorization for projects.
- Runic paid containment inscriptions reduce primary marginal container prices by 22% per level (max three in this slice). Costs 10+6n mana and 4+4n material. Expansion count is never reset. This is a provisional way to make the efficiency response solve the same concrete soft gate.
- UI preserves fixed primary navigation, paginates secondary options at six per page, and separates optional advice from admission facts. Milestone events record real trigger and opportunity, persist in local UI saves, and distinguish discovery opportunity from actual extraction.

## Evidence

First pre-clarification D2-11 revision 6190f50dc1269b6c2b3fccd26d21b056b9352830 passed 13/13 headless and 8/8 browser configurations ([CI](https://github.com/Vazhi/Mortifacture/actions/runs/46359694966)); full headless regression [46359695014](https://github.com/Vazhi/Mortifacture/actions/runs/46359695014) passed. That revision retains compulsory mastery and is superseded by the owner's clarification.

Revised candidate f86974c751796dd086a133d24e49290fbdf03ef0 passed 15/15 direct headless checks, including 1000 randomized mixed-order steps with deterministic replay, three fresh investment routes (Thermal 454 s, Binding/wide 448 s, Runic/deep 456 s) and explicit early extraction with one worker, one completed cycle and zero research. These timings are scripted, not human pacing targets.

Matched gate: next container costs 290 mana, raw capacity 256. From the identical state:
| Approach | Actual solution | Scripted elapsed | Final mana capacity |
|---|---|---:|---:|
| Thermal | Lattice and nine crystals for mixed payment | 362 s | 288 |
| Binding | Lattice and one staged reservoir, then container | 606 s | 384 |
| Runic | One inscription, then discounted container | 266 s | 288 |

Each path paid its actual costs and replayed exactly. This is proof of distinct feasible alternatives, not proof of general strategic balance. Runic is cheaper/faster in this matched example; Binding produces more capacity and the lattice unlocks additional conversion infrastructure. Comparative long-horizon returns and physical-device human comprehension remain open.

Final revised [scoped CI](https://github.com/Vazhi/Mortifacture/actions/runs/46360949976), [headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46360950328), [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46360949971) pending at this entry. Intermediate commits temporarily failed outdated tests while adapting the schema; do not treat those as verified releases. Publish only a pinned verified candidate after current tests complete.

## Remaining scope

Full campaign, world reconstruction, epoch continuity, demand-aware automatic ratio policy, specialization breakpoints and voluntary extraordinary risk remain separate design/implementation work. This candidate tests the current playtest blockers, not the entire planned game. Exact economy rates, cost multipliers, label relevance, functional prerequisites and pacing require human review. Do not close the parent issues merely because a scoped candidate passes.

## Compact-layout follow-up

The first revised CI run at f86974c passed all 15 headless checks, the full native regression and legacy interface regression. Six of eight scoped browser configurations passed; both 360×560 browsers reproduced a 3px overflow on Work/recover after concentration unlock. Revision [16f6767](https://github.com/Vazhi/Mortifacture/commit/16f6767b9d49d51e78b9f4137eee12b9a86cfd5c) reduces compact spacing and preserves worker blockage reasons in Details. No kernel changes. [Scoped rerun](https://github.com/Vazhi/Mortifacture/actions/runs/46361352123), [headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46361352120), [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46361352127). Status pending at this entry.

## Playtest readiness follow-up

The first compact-spacing correction (16f6767) reproduced the same 188/185px overflow at 360×560 in both browsers ([run 46361352123](https://github.com/Vazhi/Mortifacture/actions/runs/46361352123)); the other six configurations, full headless regression and legacy interface regression passed. The next correction [6129b3b](https://github.com/Vazhi/Mortifacture/commit/6129b3b5af0f3960d7aec5252bafcc5e0ad994f9) changes overflow detection to compare a card's scrollHeight with its own clientHeight rather than the outer panel. It adds a controls-first mode when compact layout is insufficient: redundant worker statistics move to Details (with worker count, active count and actual blockage reason); primary actions and suspension remain visible. Browser failure diagnostics now record card class and child sizes. No kernel or recipe changes. [Scoped verification](https://github.com/Vazhi/Mortifacture/actions/runs/46362280448), [full headless](https://github.com/Vazhi/Mortifacture/actions/runs/46362280406), [legacy interface](https://github.com/Vazhi/Mortifacture/actions/runs/46362280706) pending at this entry.

## Human playtest prompts

Begin fresh in the new schema, not an imported D2-10 save. Play naturally; do not try to complete optional guidance boxes or optimize a scripted route. Stop when a decision is unclear, growth loses meaning, or you reach Expansion and have explored a few investments. Specifically observe whether the challenge identifies a real limitation; the Thermal/Binding/Runic alternatives are recognizable; research outcomes and the reveal/extraction distinction are obvious; storage or station limits have understandable nearby remedies; empowerment and lineage feel economically different; finite construction demand removes order confusion. Export the session record at the stopping point (Session options → Export record). The three-strategy storage test is a technical example, not a required player route. No human acceptance or universal balance is claimed by technical CI.

## Verified playtest handoff

Pinned revision 6129b3b5af0f3960d7aec5252bafcc5e0ad994f9: [scoped CI](https://github.com/Vazhi/Mortifacture/actions/runs/46362280448) passed 15/15 headless and 8/8 browser configurations; [full headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46362280406) and [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46362280706) passed. The compact-screen overflow is resolved within the tested configurations. [Playtest ZIP](https://github.com/Vazhi/Mortifacture/actions/runs/46362280448/artifacts/15350972179) · [Evidence ZIP](https://github.com/Vazhi/Mortifacture/actions/runs/46362280448/artifacts/15350562930). Ready for human playtest. No known unresolved technical blockers within tested D2-11 scope; actual human usability, pacing and general strategic balance remain unverified. All parent issues remain open for human acceptance or broader scope.
