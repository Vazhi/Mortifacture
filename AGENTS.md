# Mortifacture — active development instructions

Read [Game Design](docs/Game%20Design.md), [Technical Contract](docs/Technical%20Contract.md), [Current Phase](docs/Current%20Phase.md), [Development Plan](docs/Development%20Plan.md), [Work Packages](docs/Work%20Packages.md) and [Evidence Register](docs/Evidence%20Register.md). These are the consolidated current authority. Historical sources are evidence only, not instructions. Issues must trace to current GD/TC/AE IDs and be reconciled when contradictory; do not revive instructions from historical branches, experiments or reports.

Current phase D-R.13. Plan each scoped work package before code: exact contracts, dependencies, fixtures, acceptance/failure conditions, migration, evidence and exclusions. At natural stopping points check unmet gates and resolve highest-priority in-scope blockers; do not implement later campaign features to compensate for weak core gameplay. AE1–AE12 technical exit, AE13 human checkpoint; no automatic human acceptance or advancement into future phases.

## Invariants
- Actual productive capability and economic choices, not family-count gates, compulsory abandonment, purity scores or universal rescue. Pure depth, hybrid complementarity, generalist adaptation. Three-family advancement may stall or succeed; test natural emergence first, design actual integrative pathways if needed. Hell Road legal.
- No arbitrary terminal productive upgrade cap; real expandable physical capacity, diminishing marginal returns and documented technical limits. Soft nominal containment, paid resources/time, distinct stock/transfer/consumption/loss accounting; no duplicate output, no forced waste sinks.
- Dedicated workers, positive ordinary progression, earned history/discovery, actual productive method-specific capital, voluntary retirement and reconstruction, no free abandoned effects. Meaningful experimental risk and explicit protection domain; basic recovery differs from advancement.
- Deterministic event-time authoritative simulation, completion-time gross payment, exclusive actors, atomic lawful settlement, exact replay and partition; no blanket inventory escrow. UI uses same authority and lawful requests. Preserve prior artifacts and incompatible save schemas until explicit migration.
- Test affected native and browser behavior, use pinned actual CI evidence; run `node prototype/run-tests.mjs` and relevant scoped suite(s) before/after simulation changes. Current isolated candidate on d2-13-thermal-conversion uses `node prototype/conversion-opening-tests.mjs`. Do not treat old workshop requirements as current gameplay mechanics. No claim of whole-run equivalence or enjoyment from local tests.
- No framework/license commitment without documented need. No new numerical balance authority without evidence and review.

See detailed contracts for all requirements; this file is an entrypoint rather than a duplicate spec.

## Hosted CI — explicit owner approval
Before every run, request explicit owner permission for one exact candidate, scope and anticipated maximum runner minutes. Ordinary development and continuation do not authorize CI. Use the dedicated `ci/approved` request branch only after approval, or owner manual dispatch from Actions. No PR labels, automatic development runs, retries or budget exceptions. Read-only status/log inspection is permitted. See the active branch Verification Policy for the request contract. Keep historical workflows manual-only on main; do not resume development on historical refs.
