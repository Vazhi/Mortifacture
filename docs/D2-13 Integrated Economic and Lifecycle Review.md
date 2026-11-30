# D2-13 integrated economic and lifecycle review

Baseline: Assembly candidate c91201313d2453c8e1bea8eb7e8cded848cfa400, draft PR #25. Dedicated native CI 46433105148 passed. Owner approved review after Assembly. No changes to gameplay or the prior playable artifacts.

## Correctness
Source inspection: single retained asset per breakpoint, actual gross payment and net storage preflight, entire multi-birth capacity accounting, participant snapshots, station allowance, upstream quote dependency, atomic settlement, explicit retirement, independent paid infrastructure, retained immutable history. The previous seven direct Assembly groups and dedicated CI cover cancellation and upstream retirement during work, full-batch admission and exact replay. Potential risk: repeated cohort ID in participant preview before split; actual settle detaches each individual and requotes. Do not label this as a reproduced bug. Need a dedicated homogeneous multi-member cohort contention regression and payment-failure test at the exact same timestamp. Existing tests do not establish all macro-phase settlement invariants.

Direct macro probes, real commands and elapsed time, no injected state:
- All three specialist Foundry states can retire and recommission Assembly via a paid experiment, keeping original discovery and replaying exactly (participants 1/3/1).
- Binding Foundry: fill 4 channeler and 3 assembler stations, queue 18 collector births, resume work, retire Assembly and Conduction. Population, stock and outstanding demand unchanged at retirement. Channeler capacity falls 4->2 and assembler 3->1; two dormant workers of each kind, active counts 2 and 1. Exact replay.
See prototype/planning/integrated-lifecycle-review-results.json. These are four focused probes, not exhaustive test coverage.

## Economic growth
Reproducible prototype/planning/integrated-growth-review.mjs against actual Assembly kernel. Six selected routes (TTT BBB RRR RTT RTB TBR), two policies, five rounds. Each round funds station expansion where needed and requests one assembler, one channeler, eight collectors, four refiners (14 bodies, 70 over five rounds). Lich can pay for infrastructure and developmental upgrades but no manual draw/recover/refine. Per-round deadline 300s, ordinary starting inventories and no injected resources. Neutral policy does not explicitly upgrade individuals; informed attempts up to three Thermal channeler empowerment or Runic assembler advances when ready; Binding policy intentionally identical to neutral (no new distinct Binding policy tested). No optimality claim. Starting state differs across routes, same state within each policy pair.

| Route | Neutral s | Informed s | Neutral net mana/remains/material | Informed net |
|---|---:|---:|---|---|
| TTT |270|288|-16/0/-4|-14/0/-4|
| BBB |306|306|-16/-14/0|-16/-14/0|
| RRR |334|358|-4/-2/-2|0/-2/-2|
| RTT |270|288|-10/-11/-1|-14/0/-1|
| RTB |306|306|-5/0/-3|-5/0/-3|
| TBR |326|350|-4/-4/-3|-18/-3/-3|

12/12 finish, 12/12 exact replay, zero completed lich resource-generation cycles. All consume some initial inventory. The informed upgrades do not speed this five-round workload (two policy pairs identical by construction), although particular resource balances improve. Different starting stock, worker composition, grade, and station investment confound between-route times; not human time or proof of permanent self-sufficiency. Total failed-cycle counters 444–595, but these aggregate heterogeneous failures and do not identify cause. Near-full resource stocks and worker-status output-room constraints in representative Binding snapshot confirm saturation exists; do not assert all failures due to saturation. Need classify failures by actual completion-time input/output context, not just aggregate counter.

Key result: fastest completion still governed substantially by Assembly cycle and installed stations, not compounding upstream architecture. Runic can conserve resources, Thermal faster, Binding unused bonus slots in fixture; no demonstration that one universally dominates or that pure/hybrid/generalist difficulty ordering is established. The prior finite-window incompatibility is real but narrow. No artificial class penalty, no forced additional costs to manufacture desired outcome.

## Principal unresolved design: architecture-owned productive capital
Current commission ledger stores proof and bonus capacity but no explicit evolving asset principal. Retained grades persist while the breakpoint method is retained even if its original upstream architecture retires. Pending dependent experiment cancels; already commissioned downstream assets remain independent. That may be correct for paid installed infrastructure, but cheap historical grade carryover and flat reconstruction can reward opportunistic switching. Current retirement removes bonus benefits and requires another paid trial, not mature paid architecture-specific capital. No demonstrated maturity-dependent loss. Do not retroactively destroy ordinary workers, independent infrastructure or permanent knowledge.

Proposed next native slice:
1. Distinguish installed independent assets, live upstream service dependencies, and historical proof; represent paid architecture-specific development separately. Grade improvements must be financed by actual production, use existing productive actions where feasible, no empty click or passive decay. Paid upgrade principal ledger includes source transaction, slot, method, installed capacity, effect and retirement. Quantify lost productive throughput, not arbitrary sunk-cost tax. Abandon preview includes dependent assets, existing station capacity, retained workers and explicit reconstruction; no double charging sunk principal. Any salvage must be bounded by actual paid inputs and cannot duplicate value. Defer exact salvage until modeled.
2. Add method-specific development policies and repeated capability challenges (rate/parallelism/efficiency), varied supply and pressure, realistic ongoing asset financing. Binding must actually exploit paid stations and network width; Runic reinvest savings over a longer horizon; Thermal invest in power with real fuel. Compare matched state and common workload, include low initial inventory via normal paid work and adaptive controls. Report measured completion-time failure causes and distinguish storage saturation from resource scarcity.
3. Native tests for stale cohort preview vs actual distinct participants, competing payment and capacity at same event, retirement with queued construction, grade reconstruction/retirement with dependency changes, exact replay/partition. Keep scheduler behavior, voluntary underprepared experiments and one retained method per slot. No family-count restrictions. Revisit interface only after coherent candidate, not endless abstract balance before any human feedback.

No issue closed. #4/#9/#19/#20 remain open. Recommended next task: implement and verify the architecture-owned development/retirement asset ledger on an isolated candidate, with provisional physical effects and actual paid costs. This provides a concrete reason to stay invested rather than switch opportunistically; no implementation moratorium. Numerical effects, mature loss/salvage and full strategic balance require evidence. 
