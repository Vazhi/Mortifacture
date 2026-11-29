# Phase D — Human playtesting and core-loop validation — Definition of Done

Status: active; D2-02 blockers and owner-approved D-R reconstruction pending.
Prerequisite: Phase C verified at 9a202876d4988500bf269659c418dd2eb5b4b218.
Purpose: determine whether the validated lifecycle mechanics produce understandable, consequential, engaging decisions during real play, rather than assume mechanical correctness establishes enjoyment.

## Scope

Start with an uncoached owner playtest on Android in portrait. Provide a touch-first portrait layout with no mandatory horizontal scrolling, reachable controls, compact resource display, actual save/log export and a way to resume. Mobile readiness is an explicit additional integration gate, not a relaxation of C1–C9. Preserve the same authoritative simulation and matched comparison mechanics. Do not instruct the player to follow the reference solution; offer help only on request and record that intervention.

Then conduct matched A/B/C comparisons using the same scenario, seed, target imprint and starting inputs. Record ordering, previous exposure, actual rules learned, and timing differences. A/B/C differ in the accepted mechanics; do not tune away their costs to manufacture equality. A deterministic matched comparison tests discovery, inheritance and automation; normal C tests the fuller risk/recovery loop.

## Mandatory exit gates

| Gate | Decision of done |
| --- | --- |
| D1 — Test readiness | Portrait mobile browser layout passes automated narrow-viewport touch checks plus desktop regression; actual owner Android launch, touch operation, export and resume verified through owner feedback. Record device/browser and version if available. |
| D2 — First-play discovery | Record an actual uncoached normal C session from a fresh foundation: first meaningful decision, time to first repeatable automation, objective progress, observed misunderstandings, blocked actions and requested assistance. Stop at objective completion or a deliberate stopping point; do not require the player to finish an unenjoyable session. |
| D3 — Matched comparisons | Owner completes or deliberately abandons one matched A/B/C session per variant; counterbalance order across any additional players where possible. Capture common-task attainment, repeated automation, actual choices and costs, action logs, subjective experience, and reasons for stopping. No fabricated human data. |
| D4 — Risk and recovery | In normal C, observe a real preparation/transition decision, preview comprehension, outcome and next action. Include player experience of regression or conditional risk if it naturally occurs or in a clearly labeled optional scenario; never compel collapse. |
| D5 — Evidence analysis | Separate mechanical results from reported enjoyment and preference. Identify recurring friction, dominant/degenerate strategies, overlooked consequences, pacing and cognitive load; compare what the player intended with what logs show. Record confounds and limited sample. |
| D6 — Iteration | Prioritize observed blockers, distinguish interface friction from mechanic problems, repair reproducibly and re-run affected headless, desktop and portrait tests. Re-test material changes with an actual player. Avoid scope expansion as a substitute for improving the core loop. |
| D7 — Decision and handoff | Produce a playtest report with evidence, unresolved issues, supported design changes, and an explicit proceed/iterate/pivot decision. Close only when D1–D6 evidence exists and no known blocker prevents evaluating the loop. Do not require a positive preference result; negative results may justify redesign. Final tuning and campaign content remain separate. |

## First-session protocol

Start the new default phylactery Awakening in portrait (no scenario setup; reproducible seed 123456789). The laboratory remains available for the later matched comparison. Revised normal first-play flow runs continuously while active, without player pause, step or speed controls. Introduce one mechanic at a time through relevant successful actions, not an opening management console. The player may inspect, experiment or end the session freely. Ask them to report what they tried, what they expected, and any confusing or frustrating interaction; do not provide solution steps unless requested. Capture initial and final logs and optional screenshots. Time target 10–20 minutes is a hypothesis, not a deadline or completion criterion. Actual Android feedback is indispensable; browser emulation does not substitute for it.

Next matched comparison: Expansion baseline, thermal imprint, default seed, same initial inputs. Pick the order before trials; initial owner order A/B/C is a provisional choice, not a counterbalanced study. Each session includes first construction and a chance to automate/repeat, unless the player chooses to stop. Record whether they would continue voluntarily and why; do not reduce this to a single score. Then normal C Continuity or Conservation for deeper decisions and risk, with actual player choices.

## D2 revision — mandatory onboarding and time gate

Before resuming the owner session, satisfy [Awakening Definition of Done](Awakening%20Definition%20of%20Done.md), including a real zero-stock phylactery start and paid embodiment. Provide a compact default first-play experience with one initial actionable mechanic, clear actual costs and feedback, and event-based progressive disclosure. Normal gameplay runs automatically while active; editing or inspecting does not suspend the clock, and manual requests were applied at cycle boundaries in the first Awakening build (superseded by the D2-02 timing requirement below). Preserve mandatory recovery; no free grants, invented training currency or tutorial-driven mastery. Keep technical test harness controls separate. Background/closed-app progress is deferred. Verify uninterrupted protected operation, disclosure gates, no double ticks and save/resume behavior. Actual owner retest is required to close the blocker.

## D2-02 revision — core interaction blockers

[D2-02 survey and analysis](Playtest%20D2-02%20-%20Awakening%20Survey.md) records actual owner feedback. Preserve the approved opening aesthetics, phylactery premise, obvious starting action, continuous active time and paid embodiment/first worker. Before the next owner test, replace preset tick-boundary interaction with immediate action start and individual timers; present automated worker categories and task allocations instead of individual cards by default; retain stable unlock order. Address reported repetition, absence of meaningful early decisions, unnecessary automation and later confusion with genuine useful alternatives and contextual explanation. The owner approved the [Awakening redesign](Awakening%20Redesign.md) on 2026-11-29; DR1–DR7 now control the technical reconstruction and handoff, superseding the survey's candidate T1–T7 gate list. DR8 is actual owner retest. Exact scheduler and economic parameters remain provisional; no implementation or new verification is claimed. Any new timing contract must revalidate exclusive actor commitment, paid inputs/outputs, protected recovery, persistence and exposed transitions. Defer comparative human A/B/C until common interaction blockers are addressed; actual retest remains required.

## D2-03 scoped timed retest

[Candidate handoff](D2-03%20Timed%20Awakening%20Candidate.md) defines the actual first-five-minute scope and records open blockers. Owner authorized this intermediate technical delivery; do not treat a scoped retest or browser acceptance as full D-R completion. Use the fresh timed candidate, export record, stop freely, and capture experience before advancing to matched comparisons.

## Evidence and stopping rule

Use local experiment exports (no external telemetry), screenshots and the player's own account. Record assistance and interruptions. Automated validation and scripted traces are technical evidence only. A single owner study can identify issues and guide iteration, not generalize preference or prove novelty. Optional independent players strengthen evidence; do not invent recruitment or outcomes. Pause at natural human checkpoints for actual feedback; autonomous work may resolve technical blockers but cannot substitute for human experience. No campaign expansion before D exit.
