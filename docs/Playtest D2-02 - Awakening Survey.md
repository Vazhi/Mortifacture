# Owner playtest D2-02 — Awakening survey

Date: 2026-11-29.
Build: Awakening technical handoff, verified commit 9e5be833e14b383468b7b0e21fcbd716fa2c0403 (build identification inferred from conversation; save/log not supplied).
Duration: 5–10 minutes
Milestone: Retirement

## Questionnaire — owner responses

| Question | Response |
| --- | --- |
| 1. How appealing was the opening screen? | Very appealing |
| 2. Was it obvious where to start? | Immediately obvious |
| 3. How compelling was the phylactery premise? | Very compelling |
| 4. How quickly were new mechanics introduced? | Slightly too quickly |
| 5. How clear were the purpose and requirements of new actions? | Frequently confusing |
| 6. How did the 10-second production cycles feel? | Much too long |
| 7. How did continuous gameplay without pausing feel? | Natural |
| 8. How meaningful were your early decisions? | No meaningful decisions |
| 9. How repetitive did gameplay feel? | Very tedious |
| 10. How did creating your own body feel? | Small but satisfying milestone |
| 11. How did creating your first worker feel? | Small but satisfying milestone |
| 12. When automation became available, how did it feel? | Unnecessary |
| 13. How understandable were resource costs and production? | Mostly clear |
| 14. How manageable was the information on screen? | Slightly overwhelming |
| 15. How comfortable was the portrait interface? | Somewhat inconvenient |
| 16. How did the visual design compare with the approved mock-up? | Equally appealing |
| 17. How strong was your sense of progression? | Weak |
| 18. How curious were you about the next mechanic? | Not interested |
| 19. Why did you stop playing? | Confusion |
| 20. Would you voluntarily continue this save? | Probably not |
| 21. What needs the most improvement? | Progression pacing |

## Additional observations — verbatim

> Glueing actions to preset ticks felt unbearably slow and not satisfying at all. It would be better to begin the action immediately and give it a timer. Also having an interface for every single automated worker will become very quickly overwhelming and busy. Instead workers should be represented in categories as progressively more powerful agents that can be assigned tasks. The buttons shouldn't change order once new buttons are introduced. For now preserve the order of unlock. Later we can make them sortable or add a filter maybe

## Evidence boundaries

Actual self-reported human experience, not a scripted run. The questionnaire establishes the reported milestone, duration and subjective experience; no action log, screenshot, precise device/browser version, save/resume observation, exact first blocked action, or timing trace accompanied this survey. Retirement milestone does not by itself prove that a particular retirement operation completed. No matched A/B/C trial or developmental-risk observation supplied. Do not infer a general population preference from one owner session.

## Analysis

**Decision: iterate before further comparative testing.** Opening premise, visual reference, obvious first action, paid embodiment/first worker and continuous play have favorable evidence and should be preserved. The new build fixes entry-point confusion but not sustained comprehension, satisfying interaction or agency. This is a substantive core-loop failure in this session, despite technical acceptance of the preceding build.

1. **Timing — highest priority.** The user reports preset tick scheduling as unbearable and wants actions to start immediately with their own timers. Existing UI queues one intent for the next global cycle; depending on click phase, completion delay varies. This couples perceived responsiveness to an unrelated global boundary. Simply shortening that boundary would not implement the requested start semantics. Separate continuous world time from per-action start/completion. Proposed mechanics: admit and commit actor/inputs at start; show duration/progress; output, history and success/failure on completion; permit concurrent different actors subject to exclusive commitment and shared-stock accounting. Do not simply run the old entire world tick on each click (would accelerate everyone else's aging/supply). Re-establish the recovery invariant over in-flight commitments, reservations, actual decay, completion ordering and explicit exposure. Durations, cancellation/refund behavior, event granularity, migration and timing balance remain design decisions to test; no specific seconds accepted.
2. **Agency and repetition — highest priority.** Reported no meaningful early decisions, very tedious repetition, weak progression, no curiosity, automation unnecessary. The actual disclosure sequence currently makes successful prerequisite actions into a largely prescribed path. More tutorials or quicker timers alone would not establish agency. Proposed design: preserve one obvious entry action, then offer competing useful investments when actual alternatives exist (personal effort versus delegation, immediate stock versus preparing durable capacity, preserving useful labor versus harvesting it). Surface concrete benefits, costs and displaced work in context. Verify at least two genuinely distinct early paths, with different consequences, from actual rules rather than arbitrary options. Do not introduce gratuitous difficulty, forced waiting, or mandatory sacrifices.
3. **Automation utility.** User's report is that automation felt unnecessary, not a diagnosis of why. Hypothesis: early production does not present a recurring workload sufficiently useful to delegate, or the value is invisible. Make delegation release the protagonist's attention/time for another valuable action; show production performed and time/effort released. Avoid repetitive compulsory chores just to justify automation.
4. **Worker representation — explicit requirement.** Default player view represents progressively more powerful agent categories and task allocations, not a card per automated individual. Aggregate equivalent workers by meaningful capability/tier and assignment; expose counts, throughput, qualification/condition/availability where useful. Keep individual identities, histories, lineage, integrity and commitments internally because selective retirement and inheritance depend on them. Contextual individual inspection/selection only when a consequential lifecycle choice actually needs it. Do not equate aggregation with an accepted flat stat-upgrade ladder; qualitative inheritance remains a core design constraint. Exact category names/tier criteria/selection rule remain provisional.
5. **Stable controls — explicit requirement.** Preserve action buttons in unlock order, append newly discovered actions, and do not reprioritize/reorder existing controls based on resources or recommended next step. Show availability and explanations in place; no automatic resort. Future sorting/filtering is optional, not in this iteration. Persist discovery order across save/resume. Where state removes an operation, define predictable unavailable treatment rather than shifting the entire layout.
6. **Clarity and pacing.** Slightly too fast introduction can coexist with unbearably slow individual actions: interaction latency and information release are separate. Explain purpose before adding a mechanic, use immediate feedback and contextual costs/consequences, avoid adding controls solely because a prerequisite counter crossed a threshold. Keep the approved sparse portrait visual language. Retest the point at which retirement becomes confusing; the exact confusing operation is not known.

## Proposed next pre-playtest acceptance scope

These are proposed technical exit criteria, not authorization to implement or evidence of success. User direction on immediate timed actions, grouped agents and stable unlock order is explicit; the particular event architecture and interaction rules above are recommendations requiring specification. Preserve prior verified laboratory and canonical lifecycle mechanics unless an affected invariant is deliberately reopened.

- T1: immediate acceptance/start and independent visible completion timer; no click-to-global-boundary waiting or world advancement per click; different available actors can work concurrently.
- T2: actual reservation, one committed operation per actor, output only on completion, deterministic event ordering, protected recovery and paid failure; tests of idle, simultaneous completion, cancellation policy, active-save resume, no offline catch-up and exposure. Reopen the affected headless proof and tests if replacing the time model.
- T3: meaningful alternative early investments and real automation utility; legal traces with consequential differences, no prescribed compulsory repetitive grind or auto-discovered mastery. Human value still unverified.
- T4: compact category/task-allocation view at growing populations; internally preserve distinct histories, identity, integrity and selective succession. Test no UI growth proportional to routine workforce size in the default view, plus truthful counts/availability and explicit donor/target selection.
- T5: stable unlock order through discovery, resource changes, unavailable states, save/load and portrait layouts; no involuntary reordering.
- T6: preserve successful opening aesthetics and continuous play; contextual discovery, readable actions and touch-ready portrait; no management-console regression.
- T7: full affected native and browser regression, actual Android-ready artifact, follow-up owner retest assessing confusion, satisfaction, pacing and agency. Technical acceptance does not establish enjoyment or complete D.

Do not start A/B/C human comparison until these common interaction defects are addressed sufficiently to evaluate the underlying differences. No campaign expansion as compensation.
