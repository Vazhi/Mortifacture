# Scheduler primitives

[task-scheduler.mjs](../../../../prototype/task-scheduler.mjs) owns deterministic queue, affordable uniform sequential prefix and phased settlement.

- Queue: order by (due, id), copied identity/timing; valid integer IDs/times, unique live IDs and supported backing. Caller owns stale-record filtering and cancellation.
- Prefix: maximum affordable uniform sequential prefix under valid resource keys, count, nonnegative per-member cost/output and numeric headroom. Nonuniform quotes are rejected. Overlapping cost/output can permit sequential affordability without aggregate upfront affordability; caller checks gross payment independently.
- Phases: deterministic comparator; pure producers first, nonpure jobs next, retry genuine deferred pure remainder once, fail residual. Classifier stable across mutations; callbacks return actual unpaid remainder or null. The primitive is not a whole transaction rollback guarantee.

Current adapters: [scheduler](../../../../prototype/engine/16-scheduler-and-dispatch.mjs.part), [completion](../../../../prototype/engine/15-job-completion-and-admission.mjs.part), [replay](../../../../prototype/engine/18-simulation-and-command-replay.mjs.part). Revalidate changed representation, ordering, settlement, time, or callback contracts.
