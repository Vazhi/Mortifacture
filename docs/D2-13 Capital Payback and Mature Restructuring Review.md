# D2-13 capital payback and mature restructuring review

## Baseline and scope
Native capital candidate 7441a24e38033dd718eeed2f781776c6233a0c59, PR #26, dedicated CI 46435819688 passed. Review only: no gameplay, interface or playtest changes. The governing owner-approved design is adaptive generalism, not a hard family-count limit or guaranteed stall. One retained architecture per breakpoint, costly explicit retirement/recommissioning; preserve actual paid worker investment and permanent history.

## Extended payback
Six identical-state pairs from actual Foundry routes. Ordinary expansion vs one additional installation at each retained stage (30s installation time), 12 rounds of 14 workers (1 assembler, 1 channeler, 8 collectors, 4 refiners), restore at least 75% of each raw storage cap after each round. No lich resource-generation work, paid stations/investments, no synthetic stock. Initial single-attempt policy stopped two TTT runs after 140 births: conduit expansion cost 42 mana / 14 remains / 8 material was affordable at admission but failed at completion; remaining mana 29 and 31 respectively. This is accepted competition under completion-time payment without reservation, not proof of an architectural stall. Revised policy retries within round budget, both complete. Other ten runs already completed without failed lich commitments. Source and original/retry result files retained.

| Route | Undeveloped total s | Developed total s | Developed operating s excluding 30s installation | Difference total s |
|---|---:|---:|---:|---:|
| TTT |564|570|540|+6|
| BBB |608|616|586|+8|
| RRR |596|598|568|+2|
| RTT |512|550|520|+38|
| RTB |580|600|570|+20|
| TBR |592|638|608|+46|

All 12 complete 168 bodies, exact journal replay, zero manual resource generation after matched starting checkpoint (including Thermal retry results). None recoup installation time within 12 rounds. Pure routes close to time payback; some mixed routes have worse operating time even excluding installations. This is not evidence every investment is useless: workload/policies fixed and assembly capacity/storage dominate; paired differences not optimized, no changing challenge, no final supply stress calibration. Resource and time metrics differ. The 75% stock floor is an experiment condition, not new gameplay. Initial Foundry inventories differ across families, but match within pairs. No claim of perpetual growth or exact payback beyond observed horizon.

## Mature restructuring
Five actual Foundry routes: two paid Assembly installations and three 14-body growth rounds before forking exact state. Four policies: keep two installed levels, develop third level, retire/recommission alternative without additional installed levels, or retire/recommission and install two replacement levels. All pay for required station capacity and 6 subsequent rounds of 14 workers with 75% raw reserves after each. Collectors created by experiments are credited against planned collector demand (same total/worker mix), not bonus births. No manual resource generation. Actual paid preparations and underprepared useful experiments permitted. In initial BBB switching test, one station expansion did not cover dormant forms plus next assembler, causing queued-demand stall. Corrected policy loops to buy all necessary capacity before requesting additional bodies; this is a planner correction, not gameplay fix. Exact recovery screen rerun for all cases; original single-expansion evidence retained.

| Starting | New Assembly method | Keep | Develop | Switch | Switch + rebuild |
|---|---|---:|---:|---:|---:|
| TTT | Binding |232|282|236|240|
| BBB | Runic |250|266|366|358|
| RRR | Thermal |228|234|243|279|
| RTB | Thermal |246|254|277|305|
| TBR | Binding |236|254|266|286|

20/20 finish 84 births, exact replay, immutable first discovery; zero lich resource generation. All times seconds incl paid preparation/reconstruction. Lost additional capital principal (mana/remains/material): Thermal 36/12/18, Binding 24/30/21, Runic 30/18/18. Binding retirement removes four bonus stations including commissioning capacity; dormant workers survive and ordinary station reconstruction paid separately. BBB->Runic pays for productive lineage advance and two experiments (one underprepared), then ordinary capacity; switch alone 116s slower than keeping; reconstructing two Runic installations recovers 8s net vs switching without development but remains 108s slower than keep. TTT->Binding switch alone only 4s slower: meaningful heterogeneity, but cheap switches still potentially attractive. Sunk principal already paid, not charged again; new payments and transition times included. No salvage implemented. These are selected alternative targets, not exhaustive optimization. Keeping wins all five on this fixed workload; this does not prove switching is never advantageous or that family count determines difficulty.

## Consequences
The mechanism now demonstrates mature switching costs under actual production, including capacity loss, ordinary reconstruction and preparation. But investment payoff remains weak for these fixed policies; no stage-changing challenge in the extended experiment. A stable growth workload alone cannot establish the intended adaptive strategy. Need distinguish (a) cost of leaving a mature architecture, (b) benefit of new capabilities, (c) objective-specific productive bottleneck. Avoid automatically lowering costs or escalating generic demand until a preferred class wins. Do not make repeated switching universally optimal or mandatory, and do not penalize three families by count.

## Next best task
Implement a native, bounded **post-Foundry capability challenge demonstrator** with multiple economically distinct paths to a common outcome, using actual paid production, finite actor/time/throughput and efficiency constraints, not labels or a proposed fixed restoration recipe. Start with measurable continuous material supply, net energy and concurrent paid reproduction under a defined supply pressure; provide Thermal intensity, Binding coordinated throughput and Runic efficiency alternatives. This is an experimental challenge, not a finalized fourth architecture or civilization endpoint. Use mature-state forks and compare staying, investing selectively, alternative methods and costly switching (including experiments and existing capacity recovery). A case where staying fails but adaptation succeeds for economic reasons, plus cases where staying wins and all three pure strategies have a viable method, is essential. Validate actual same-timestamp contention and homogeneous cohort participants, zero-benefit upgrades, and stale dependency before promoting; then integrate interface/browser tests and human playtest. No general approval moratorium. Keep #4/#9/#19/#20 open. Numerical investment values and long-term difficulty remain unresolved; no gameplay changes here.
