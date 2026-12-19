## Initial responsibility register

### SCHED-QUEUE — Protected (symbol only)

- Path: [prototype/task-scheduler.mjs](../../../../prototype/task-scheduler.mjs), eventQueue L2–8. Reference blob: `36f73bcab1e3922aa9db9f1ccc70f61114540d00`.
- Contract: deterministic min-heap ordered by (due, id), copied identity/timing, null when empty; caller supplies valid heap backing (intentionally mutable), safe integer IDs/times, unique live IDs and supported heap length. Stale records and cancellation are caller responsibilities; no universal malformed-input validation or arbitrary-length guarantee.
- Dependencies/callers: no imports; conversion-opening advance L1038–40 owns backing, stale filtering, relay/fuel wake and priorities. Standalone builder embeds module. Historical scheduler prototype also calls it.
- Evidence: direct tied-order test in conversion-opening-tests L282; reported native smoke20/20 with identical primitive and test blobs; exact paid PR66 replay/partition and independent static reviews (see Evidence below).
- Change/revalidation: preserve tie order and backing compatibility; reassess ID/time representation, ordering, backing ownership, packaging, or changed adapter contract. Scheduler file as a whole remains Established.

### SCHED-PHASES — Protected (symbol only)

- Path: same scheduler file/blob/reference, settlePhases L13–18.
- Contract: sort copied jobs by supplied deterministic comparator; attempt pure producers first, nonpure jobs next, retry genuine deferred pure remainder once, fail residual. Classifier stable across attempt mutations; callbacks return actual unpaid remainder or null and never invent work. Not a transaction atomicity guarantee; classifier, economic law, priority/service fairness and actual effect handling are outside this responsibility.
- Dependencies/callers: engine advance/attempt/resolve and phase adapters, L941, L957–71, L1038–40; no imports; standalone packaging.
- Evidence: L282 direct ordering/deferred trace, same reported smoke and paid replay evidence as SCHED-QUEUE.
- Revalidation: comparator/classification/remainder semantics, partial settlement, order or packaging change. No blanket scheduler-policy freeze.

### SCHED-PREFIX — Established

- Path: same scheduler file/blob, affordablePrefix L9–12.
- Contract: maximum affordable **uniform sequential** prefix under valid complete resource keys, positive count, nonnegative safe integer per-member cost/output, valid caps/headroom; reject nonuniform quotes. Overlapping cost/output can allow a sequential prefix whose aggregate upfront payment is unaffordable (5 stock, cost5/output5 per member, count2); caller independently checks gross aggregate settlement. Does not validate arbitrary malformed domains.
- Dependencies/callers: conversion-opening admission/settlement adapters and numeric stock/ledger headroom; caps are numeric parameters, not ordinary gameplay containment.
- Evidence: L281 independent scalar oracle (12,000 small cases), not included in smoke; historical broad native result has exact-tree/named-case limitations. PR66 paid nonuniform batch and rejection are adapter evidence, not direct prefix proof.
- Residual: recover named existing scalar result or tiny independent direct cases (overlap, multikey, near-range, nonuniform rejection), confirm caller domain before whole-file promotion. Revalidate changed representation, keys, prefix semantics or gross admission. No new broad tests authorized.

