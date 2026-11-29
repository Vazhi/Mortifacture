# Phase C — Interface acceptance review

Status: technical exit verified, 2026-11-29.
Controlling [definition of done](Interface%20Definition%20of%20Done.md).
Verified code commit: `9a202876d4988500bf269659c418dd2eb5b4b218`. Later handoff commits update documentation only.

## Reproducible evidence

| Run | Result |
| --- | --- |
| [Native headless regression](https://github.com/Vazhi/Mortifacture/actions/runs/46264066196) | Node v22.23.5; 178/178 assertions, 21 suites, legal reference PASS, 47/47 headless evidence links and all six R1–R6 evidence checks pass. |
| [Interface acceptance](https://github.com/Vazhi/Mortifacture/actions/runs/46264066171) | Chromium 141.0.7390.37 and Firefox 142.0.1, each 26/26 named acceptance checks, no uncaught page errors. |
| [Browser evidence artifact](https://github.com/Vazhi/Mortifacture/actions/runs/46264066171/artifacts/15311268155) | Browser results JSON, actual screenshots, and local A/B/C exported experiment logs for each browser. GitHub artifact availability is subject to repository access and retention. |

Run `node prototype/web/serve.mjs` from a checkout and open http://127.0.0.1:4173/. The normal game has no npm runtime dependency. For tests, see [Workshop User Guide](Workshop%20User%20Guide.md). Browser CI pins Ubuntu 24.04 and Playwright 1.56.1; Ubuntu 26.04 was unsupported by this browser package. Desktop Chromium/Firefox tested; Safari, mobile, other OS/browser combinations and final accessibility compliance are not verified.

## C1–C9 ledger

| Gate | Decision | Named browser acceptance evidence (both browsers) and supporting contracts |
| --- | --- | --- |
| C1 | Met | C1-C4-expansion-baseline/constrained; C1-C4-conservation-baseline/constrained; C1-C4-continuity-baseline/constrained; C1-C4-selected-lineage-2-baseline/constrained; C5-seeded, C5-architecture; C1-C6-restart-and-race. Fresh server launch, all six normal starts, both initial Continuity lineages, all three risk modes, confirmed/declined restart. |
| C2 | Met | C2-C3-route; C3-custom-succession; C8-C9-browser. Shared inventory, five interactive nodes, real per-form properties, histories, eligibility, lineage, integrity/stress, committed forms, actual route assignments, planned requests and outcomes. Authoritative catalog and request previews, no duplicate rule arithmetic. |
| C3 | Met | C2-C3-route; C3-repeatable-retire-forge; C3-custom-succession; C3-repeatable-renewal; six objective paths. Named and editable custom guarded routes execute actual operations; repeatable retirement/forge and reincarnation; stop removes policy requests without disabling mandatory recovery. Custom assignment policy is not an automatic optimizer or general-purpose graph editor. |
| C4 | Met | All eight C1-C4 objective paths and C2-C3-route investigation check. Artifact investigation adds knowledge, not mastery; manual demonstrations and actual successful operations unlock legitimate pathways. The objective state is authoritative and persists. No C-only objective imposed on experimental A/B. |
| C5 | Met | C5-seeded; C5-architecture; C5-protected-outcomes; C5-protected-stochastic-stagnation; C5-exposed-collapse-founder; C5-conditional-boundary; C5-conditional-failure-recovery. Real protected advancement, actual seeded failed transition with protected stagnation, declined exposure, deliberate exposure and legal collapse/refoundation. Constructed post-exposure boundary is separately identified; actual conditional recovery success/failure and source-limited lich recovery execute through UI. No forced-outcome control. |
| C6 | Met | C6-timing-persistence; C1-C6-restart-and-race; C5-seeded/architecture replay; C7-variant-A/B/C journal replay. Invalid save leaves live state unchanged; valid import confirms and discards queued commands, pauses clock. Timer run/pause, speed switch cancels old timer, pagehide pause, keyboard step; complete simulation parity against equivalent direct session commands. No offline advancement. |
| C7 | Met | C7-variant-A/B/C; C7-local-experiment-export; interface-contract-experiments 20/20. Same presentation, matched blank-start inputs, chosen common imprint task, real differing mechanics and repeat policy, replay-validated comparison journal, no player-controlled outcomes. Exported local logs include initial/final save, actions/order, events, costs, guard/failure/intervention evidence, visible wall time and running time, first decision/automation/objective metrics. |
| C8 | Met for technical readiness | C6-timing-persistence keyboard step, C8-C9-browser actual scripted walkthroughs/screenshots, native labeled controls and focus-visible styling, contextual requirements and preview feedback, user guide. No owner/human smoke session was available; no claim of measured human usability, actual 10–20 minute pacing or enjoyment. Human calibration is Phase D per the accepted definition. |
| C9 | Met | Native headless and both real browser CI jobs passed at the same code commit; full test command, user guide, artifacts and this ledger. No known blocking defect remains in tested desktop contract. |

## Normal objective paths

Both browsers reached identical authoritative completion evidence.

| Configuration | Expansion | Conservation | Continuity lineage 1 | Continuity lineage 2 |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 12 | 36 | 37 | 41 |
| Constrained | 12 | 37 | 67 | 71 |

Values are simulation ticks at first completion from legal foundations. Both Continuity choices are attainable, including the blank lineage after lawful property-changing renewal. These are scripted reference paths, not human timings or mandatory play strategies.

Repeated automation via actual controls: 9 forges and 9 retirements in the named Conservation policy over 180 cycles; custom binding succession 2 forges and 3 retirements over 180 cycles; Continuity 6 renewals over 100 cycles. No extra manual action during those evaluation windows. Custom routes can eventually lose assigned workers; this is an economic/policy outcome, not an indefinite specialist survival promise. Named policies provide adaptive staffing; a new idle worker does not silently inherit an unrelated role.

## Comparative readiness

| Variant | Common thermal forge task tick | Successor property | Further autonomous forges / 90 cycles |
| --- | ---: | --- | ---: |
| A — fixed recipe | 8 | none | 11 |
| B — lifecycle extraction | 6 | none | 3 |
| C — inheritance | 6 | thermal | 3 |

Example verified Expansion, matched blank inputs, deterministic. Costs and time differences are intentionally retained, not tuned to equality. The user chooses scenario and target imprint. All three modes require actual manual successful operation before the corresponding construction policy can repeat it; no mastery from waiting. A's adapter-local learned craft/forge permission is replay-proven and separate from C campaign mastery. B/C use actual qualified donor retirement; only C can perform the specialist function. Comparison journal is bounded to 10,000 actions and replay reconstructed, not a trusted mutable state import. This is a prototype technical limit; long session replay cost can grow, and production-scale performance remains untested. Human comparative evaluation remains Phase D.

## Related defects and resolutions

- Initial recovery batch guard returned only aggregate rejection counts; factored a read-only admission plan with per-request reasons and actual branch costs. Later previews use admitted prior requests rather than accidentally treating rejected requests as executed. The renderer does not implement recipe or probability rules.
- Persisted assignment labels did not themselves execute in the protected controller. Added editable custom route policy with actual guarded requests and mastered cultivation/retirement/forge/renewal rules. Rejected incompatible service assignment at kernel/session boundary and validated imported roles. Added 20 contract assertions and re-ran previous 158.
- Initial comparison adapter was manual only. Added real repeat policies to all A/B/C modes, adapter-local learned permission from actual operations, and replay validation on dispatch/import. No direct raw-engine calls from the browser UI or player-supplied outcome switches.
- Browser infrastructure initially failed on unsupported Ubuntu 26.04; pinned 24.04. Later browser test attempted to change intentionally disabled deterministic animation control; fixed the harness. Expanded conditional-failure test expected immediate refoundation despite delayed remains supply; corrected the test to wait through actual source cycles, not grant materials. All fixes verified in final native and browser runs.
- Active visible wall time is separated from running time, recorded locally; automated walkthrough time is not a human measurement.

## Exit and remaining limits

C1–C9 met for the defined technical workshop. No owner or external human playtest has been conducted, no claim about intuitive usability or enjoyment, no final pacing/balance, no production-grade security/performance, no mobile/Safari verification. Supported normal C interface uses session schema 2; comparison modes use deterministic replay journals. Conditional recovery boundary evidence includes a labeled constructed save; the separate exposed collapse trace is legal from foundation. Campaign T48–T51 (Genesis and biology), final artwork, NG+, offline catch-up, online services and general-purpose graph editing remain out of scope.

Next phase: D, human comparative playtesting. It should begin with actual owner/player use of this workshop; compare A/B/C under recorded matched conditions, gather observations and logs, identify friction/strategic differences, and reopen affected technical gates if evidence requires. No Phase D implementation or human-result claims made in C.
