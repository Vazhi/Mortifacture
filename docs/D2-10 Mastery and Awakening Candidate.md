# D2-10 — mastery, continuous lich work and restored Awakening

D2-09 human review identified blockers in #1, #2, #3, #5 (scoped order control), #6 and #7. See the [recorded feedback](https://github.com/Vazhi/Mortifacture/commit/ab356fe936a7d039b61dc111d50c92c0306f6ac1) and [repeat/default clarification](https://github.com/Vazhi/Mortifacture/commit/d834e1309def52bfa85417df4ca92bbbac9a02ba). D2-09 remains pinned at f65276a31bcdad40232f90a7fb3f663ae6da54a9.

## Provisional implementation

Independent save schema `awakening-mastery-1`; no automatic migration from D2-09. Dedicated persistent forms, one-time discoveries and history accounting remain. Scene restores the prior phylactery and vessel artwork; body restoration is paid on the same kernel, then a deliberate Enter Founding handoff introduces management. No free resources/worker. The scene narrative is adapted to the new permanent-worker mechanics.

- Collection mastery: 3 living collectors, 30 independent cycles, 2 knowledge, one collector at mastery 6.
- Refinement mastery: 2 living refiners, 18 independent cycles, 6 material spent on real construction/development, one refiner at mastery 6.
- Mana mastery: 2 living channelers, 20 independent cycles, 24 mana invested in containment or worker development after conduit installation, one channeler at mastery 6.
- Each demonstration is latched once achieved. Only then reveal the associated one-shot imprint; a qualified live donor is still required. Material reinvestment is total qualifying expenditure, not resource provenance traced to a particular worker.
- Foundry: 16 independent assemblies, two distinct assembled types, two living assemblers, two channelers, two refiners, installed workshop. The workshop initially supports one station, with up to two paid expansions (8/12 mana, 12 remains, 6 material each). The two-channel limit remains until Foundry. Assembly starts paused; explicit buttons choose the next construction type, pause stops new admissions only. Existing commitments preserve their recipe.
- Lich repeats ordinary actions, including empowerment and lineage advancement, while legal. One-time discoveries, unique installations and explicit dismantling remain one-shot. Default may be set to a discovered repeatable, non-dismantling action (study excluded from defaults in this prototype). Selected work takes priority at each admission; blocked primary can temporarily use default. Stop clears selected and pauses automatic lich work until resume/select/default change. Default choices available in Strategy after embodiment.
- Objectives expose missing worker counts, mastery/production progress and navigation links to canonical actions; detailed remedies include storage constraints and expansion. Distinct station occupancy/reservations and actual missing resources shown. This is not the full demand-aware strategy policy.
- The main navigation is fixed in management only; the scene has a distinct small action set. Exact thresholds, station costs, objectives and default semantics are provisional for human review.

## Direct headless verification

10/10 checks passed, including 12 seeded traces × 100 mixed actions/time advances with accounting and exact replay. Scripted routes at 612.5s and 601s to Foundry transition, both 30 living forms at final sampling; stage achievement timestamps 152.5s collection, 220.5/222s refinement, 437.5/427s mana. Route A invests in physical expansion and empowerment (plus containment to avoid saturation); B uses lineage and containment. Neither proves long-run economic balance or ideal human pacing. The initial mana route hit storage saturation before 20 cycles; adding real containment and a visible remedy resolved it. Prior D2-09 scripted routes 416.5s and 457s.

## Browser evidence

Initial run 46353386017 failed all eight configurations because the SVG vessel retained the HTML hidden attribute when assigning the unsupported SVG hidden property. Fixed in 3c7b30cede373346a1ea0fcc53344fa994d6768a, final verification pending at document creation. Do not treat this as a verified handoff until browser acceptance and relevant regression pass.

## Out of scope

Full sustainable tall/wide/deep economy (#4), automatic Strategic Direction (#5), voluntary developmental risk (#8), world reconstruction and epoch lifecycle are not implemented in this review slice. Human review determines whether the extra mastery goals feel purposeful rather than grind, assembly choices are comprehensible, and the scene transition preserves the earlier appeal.

## Subsequent technical review

The corrected scene revision [3c7b30c](https://github.com/Vazhi/Mortifacture/commit/3c7b30cede373346a1ea0fcc53344fa994d6768a) passed [all eight browser configurations](https://github.com/Vazhi/Mortifacture/actions/runs/46353530446), [full headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46353530378), and [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46353530353). A further code review identified an unaffordable-preferred-target blocker: a repeatable modification should choose an affordable eligible alternative before waiting. Revision [8a1a61e](https://github.com/Vazhi/Mortifacture/commit/8a1a61e12ba48c16225177ed816cd1f56210fff9) resolves this using deterministic ranked affordable selection; exposes exact output room, specific eligibility requirements and committed assembly types; retains a maxed workshop expansion card with a specific reason until Foundry; includes a direct expansion remedy in assembler details; clears an obsolete workshop-expansion idle default at Foundry. The 11/11 direct headless checks pass including the new alternative-target case. Final scripted transitions now 608.5s and 601s. Final [browser CI](https://github.com/Vazhi/Mortifacture/actions/runs/46354003568), [headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46354003578) and [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46354003600) were pending when this entry was recorded. Do not conflate the two revisions.


## Final verified candidate
Pinned 8a1a61e12ba48c16225177ed816cd1f56210fff9. [D2-10 scoped CI](https://github.com/Vazhi/Mortifacture/actions/runs/46354003568) passed 11/11 headless and 8/8 browser configurations. [Full headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46354003578) and [legacy interface regression](https://github.com/Vazhi/Mortifacture/actions/runs/46354003600) both passed. [Playtest ZIP](https://github.com/Vazhi/Mortifacture/actions/runs/46354003568/artifacts/15347582052) · [Evidence ZIP](https://github.com/Vazhi/Mortifacture/actions/runs/46354003568/artifacts/15348150005). Ready for human playtest; scoped technical remediation completed. Numerical pacing, mastery thresholds, notification relevance and physical-device usability remain provisional. Full #4, #5 and #8 remain open. No claim of general strategy balance or campaign completion.
