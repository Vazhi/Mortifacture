---
name: mortifacture-playtest
description: Analyze Mortifacture player feedback, saves, interaction records, screenshots, and gameplay friction; prepare focused human playtest scenarios when requested. Use for Playtest, Analyze this save, or player-experience questions; not for general code review, implementing fixes, or simulating human acceptance.
---

# Playtest Mortifacture

Translate actual player experience and diagnostic evidence into actionable findings. Human enjoyment and acceptance belong to the owner; automated behavior is not a substitute.

## Establish the session

- Read current `AGENTS.md` and applicable authority from main in `Vazhi/Mortifacture`. Use `docs/context/verification/policy/playtest-first.md` and relevant task routes. Consult milestone evidence only when the requested acceptance decision needs it.
- Identify the played build, commit/schema if known, platform, and actual player objective. Inspect supplied feedback, saves, screenshots, or interaction records directly; retain the original evidence. Do not assume the played build is current main. If provenance is missing, label it unknown and limit claims accordingly.
- Use the played candidate's available evidence and applicable contracts to explain its behavior. If the played build differs from current development, distinguish diagnosis or reproduction of that candidate from comparison with current source; do not attribute current behavior to an earlier build without evidence. If a save is incompatible, report the limitation; do not migrate it, reconstruct historical code, or alter the original.

## Diagnose and evaluate

1. Separate observed actions and outcomes, explicitly reported player experience, inferred causes, and missing evidence. A click count, pause, failure, or long session alone does not establish intent, frustration, or enjoyment.
2. Identify consequential friction: unclear choices or feedback, repetitive input, unproductive waiting, inaccessible progression, misleading resource attribution, or violations of paid economic and identity rules. Compare intended mechanics with actual state and outcomes. Distinguish bugs, presentation defects, design weaknesses, legitimate tradeoffs, and open questions.
3. Inspect only affected source and dependencies when causal diagnosis requires them. Reproduce consequential issues using current native checks, deterministic replay or focused browser interactions where feasible; use virtual time instead of unnecessary waiting. Identify the exact candidate used for each rerun; distinguish reproduction on the played candidate from checks on current development and from interpretation of existing evidence. Do not fabricate missing telemetry or treat a hypothetical player model as human feedback.
4. If preparing a playtest, select a playable candidate and a small set of meaningful decisions or open questions. Give concise instructions that permit natural strategies rather than prescribing success. Request observations only when they materially inform the decision. Reuse existing records and verification; do not introduce new instrumentation or mandatory reporting without demonstrated need.

## Findings and handoff

Report the observed player experience, evidence and build identity, prioritized issues, likely causes with confidence limits, and the smallest useful correction or next test. Separate technical blockers from experiential uncertainty and optional improvements. Record any explicit owner acceptance with the specific interaction, mechanic, or build scope it covers and remaining uncertainties. Do not generalize partial acceptance to the whole build; neither successful tests nor absence of complaints proves acceptance.

Stop once the requested analysis or playtest preparation is complete. Do not mutate saves, implement fixes, promote builds, or close work unless separately authorized. Route approved follow-up work by its actual type; preserve relevant evidence and avoid repeated retrieval. If reproduction is unavailable, report the limitation rather than inventing results.
