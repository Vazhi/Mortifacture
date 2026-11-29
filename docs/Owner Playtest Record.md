# Phase D — owner playtest record

Status: D2-02 Awakening owner survey received; iterate core interaction and pacing before next playtest. No human play has been inferred from automated execution.

## Session D2-01 — first normal workshop

Proposed starting conditions (player may change freely):

- Android, portrait; actual browser and device version to be reported.
- Normal C, Expansion, baseline, deterministic, seed 123456789.
- Start paused. No reference sequence or recommended automation shown.
- Stop when the objective completes, the player chooses to stop, or an interaction blocker prevents meaningful progress. Save and export the experiment log before replacing the session.

Record when available:

| Item | Observed result |
| --- | --- |
| Launch / screen readability / touch navigation | Not observed |
| Save, close/reload, import/resume | Not observed |
| First meaningful decision and rationale | Not observed |
| First obstacle or misunderstood rule | Too much information at once; player does not know where to start. |
| First autonomous production path | Not observed |
| Objective / stopping reason | Not observed |
| Time, interruption and assistance | Not observed |
| Whether player wants to continue and why | Not observed |
| Save/log/screenshot reference | Not received |

Player feedback should be collected in their own words before interpreting logs. Help on request; note when guidance changes the uncoached session. Record the actual browser, orientation and access method (offline file or local Wi-Fi). The observer must not convert successful scripted tests into human findings.

## Later sessions

Use the matched A/B/C task and a separate normal C developmental transition session as specified in the [definition of done](Playtest%20Definition%20of%20Done.md). Add actual evidence and issues as play proceeds. Do not pre-populate preference, engagement or balance conclusions.

## D2-01 — immediate owner feedback

> My immediate feedback is there is way too much provided to the player at once. Gameplay should be introduced at a comfortable pace one mechanic at a time. I don't even know where to start. Secondly due to the nature of the game I don't want a pause button. It's always running. The built in training wheels will prevent collapse before tire player has a chance to build a stable progression so there's no need for pausing.

Observed blocker: information overload before meaningful first action. Owner rejects player-controlled pausing because protected recovery is intended to support uninterrupted play. No save/log or later objective outcome received.

Accepted direction: progressive disclosure, continuous active gameplay without pause/step controls. Proposed implementation: simplified normal first-play interface introducing mechanics through successful actions; keep technical controls separate. Background/closed-app progression remains deferred. Reopen affected interface/time gates. Exact lesson sequence and pacing are provisional.

## C′ pre-playtest iteration

Owner clarified that the player is the first productive entity, then approved the phylactery opening and the portrait visual mock-up. The next owner session starts from the phylactery in the separate default Awakening build, not from the prepopulated scenario laboratory. No human retest outcome has been received. Exact mechanics/costs and fixed cycle pacing remain provisional. See [phase gates](Awakening%20Definition%20of%20Done.md).

## C′ exit and next human session

Native [Node regression](https://github.com/Vazhi/Mortifacture/actions/runs/46268314337) passed (197/197, 22 suites, 47/47 evidence links). Final [browser run](https://github.com/Vazhi/Mortifacture/actions/runs/46268314262) passed: 26/26 desktop checks per browser, four laboratory portrait runs and four Awakening portrait runs (360/412 px, Chromium 141 and Firefox 142), including the corrected SVG form visibility. Verified commit `9e5be833e14b383468b7b0e21fcbd716fa2c0403`. [Standalone HTML artifact](https://github.com/Vazhi/Mortifacture/actions/runs/46268314262/artifacts/15313530229), SHA-256 `3e1685d391d9f23e32975984a07766be16a9a33b2e39ffd8a760d4433fd85304`.

D2-02: restart from the default phylactery in portrait, not from a laboratory scenario. Uncoached play; no prescribed solution. Owner may stop at the first confusion or interesting decision. Report device launch, touch, clarity, timing, and what they expected. Export local playtest record if possible. No human findings from the new build yet.

## D2-02 — completed owner survey (2026-11-29)

[D2-02 survey and analysis](Playtest%20D2-02%20-%20Awakening%20Survey.md) preserves all 21 responses and additional observations verbatim. Owner played 5–10 minutes, reported reaching retirement, and stopped due to confusion; probably would not continue this save. Opening aesthetics, clear first action, phylactery premise and continuous play were positive. Ten-second preset ticks, tedious repetition, lack of meaningful decisions, unnecessary automation, weak progression and later confusion were negative. Explicit requested changes: actions begin immediately with their own timer; represent automated workers by progressively more powerful categories with task assignment instead of individual cards; retain button unlock order rather than reordering. Prior technical P1–P7 verification remains historical evidence, not a human acceptance result. No save/log supplied; exact operation sequence, device/browser and action durations remain unverified. Proposed decision: iterate on common interaction blockers before A/B/C human comparisons; no implementation authorized by the feedback-recording request alone.
