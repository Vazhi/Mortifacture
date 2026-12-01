# Verification policy — development without test bloat

Effective 2026-12-01. Governs active industrial work; replaces the previous requirement to run historical suites and all economic experiments after every change. This is a workflow change, not a reduction in release acceptance or an amendment to game mechanics.

## One active workflow and four scopes

| Scope | Trigger | Coverage |
| --- | --- | --- |
| Smoke | Routine PR revision or main push | Syntax, deterministic standalone parity, containment suite, 18 representative native invariants; one Chromium 360×560 interaction run only for UI source/build/test/dependency changes (or no reliable diff). |
| Full | Explicit dispatch or one-time PR label ci:full | All native regressions and all eight Chromium/Firefox viewport configurations; no automatic economic experiments. |
| Economy | Explicit dispatch or one-time PR label ci:economy | Current paid-capital, unmanaged progression and recovery comparisons; no duplicate browser/native full run. |
| Release | Explicit dispatch or one-time PR label ci:release | Full regression and current economy evidence, followed by separately scoped AE gates and actual human acceptance. |

Manual scope uses workflow_dispatch when available; alternatively applying a named PR label triggers exactly one run. A label remaining on the PR does not select the scope of subsequent synchronize events. Remove/reapply only for a new intentional run. Smoke concurrency cancels superseded smoke runs; acceptance runs have separate keys. The automatic PR trigger replaces duplicate push+PR executions. Historical branches and already-published artifacts remain untouched. Required-check settings are repository administration, not assumed accessible; preserve the existing workflow and primary job name.

## Test budget and ownership

- Keep one native test entrypoint, one browser entrypoint and the containment contract suite. Smoke budget: maximum 20 native cases plus containment. A new smoke test replaces or extends an existing case unless a genuinely new critical invariant needs coverage. Target under two minutes of runner execution for engine-only smoke; investigate measured overrun rather than inflate timeout. Do not treat queue time as engine runtime.
- Prefer invariant tests, independent scalar oracles, shared paid fixtures and parameterized representative cases. A defect gets one meaningful regression at the lowest useful level; do not duplicate it across browser, engine and economic harnesses without distinct assertions. Include actual cost and conservation only once through shared helpers; browser checks cover user-facing behavior, not economic permutations.
- Before adding coverage, identify the invariant, its existing owner, and which existing case can be extended/replaced. Remove obsolete assertions and duplicate test entrypoints only after mapping their unique coverage to a retained test or pinned historical evidence. Do not weaken a correct assertion to get green. Full suite size is not a target; review and consolidate when it grows without new coverage.
- Economic comparisons are design evidence, not per-commit correctness tests. Run focused comparisons for affected mechanics, not every family/role/horizon combination. Expand a matrix only when the result could change a design decision. Retain bounded adverse and competent cases; do not repeat a completed proof under unchanged rules. Existing staged 24-row matrix is held outside the active candidate pending review for unique value; use representative cases before expanding.
- Full checks at meaningful integration milestones, before release, and after changes crossing core scheduler, accounting, replay or interface contracts. Re-run a failed scoped check only after diagnosing its first underlying cause. Do not block unrelated implementation on queued CI or create empty retries. A green smoke run is not release acceptance.
- One atomic source/generated-artifact commit. Verify syntax, input eligibility, bounded fixture progress, actual available resources and build parity before expensive execution. Save compact results, full evidence only when meaningful; routine success produces no uploaded artifact. No unbounded loops, invented test states, silent skips or arbitrary game restrictions to satisfy tests.
- Preserve evidence in immutable commits and run links; historical experiments remain retrievable, not active automated gates. Older workflow YAML files are removed from this branch; their exact original contents and all legacy test scripts are retained at the archival baseline below. Legacy scripts are not required on routine changes and should be edited only if their historical candidate is being maintained.

## Baseline and evidence

Pinned v27: [46848064](https://github.com/Vazhi/Mortifacture/commit/46848064234907f5c33d205de1c198c5fde1be54), [run #278](https://github.com/Vazhi/Mortifacture/actions/runs/46582371975): 95/95 current native tests, 8/8 containment, 8/8 browser configurations, both diagnostic jobs passed. Generation-four Runic retention: actual 6 mana + 1 remains, 13s including funding versus fresh 9 mana + 3 remains gross, 16s. Historical workflow definitions are available at this commit. This baseline is not human/release acceptance.

## Development-cycle integration
Use the [Development Cycle](Development%20Cycle.md) for work selection, batching, stopping rules and high-value owner consultation. A pending routine CI job is an evidence dependency, not a general development blocker. Keep a verified baseline and avoid superseding meaningful acceptance runs. Do not generate a new matrix, harness or broad audit solely to stay busy while runners are queued. After two materially similar failures, diagnose and change tactic or isolate a concrete blocker. The first consolidated smoke run [#280](https://github.com/Vazhi/Mortifacture/actions/runs/46583757207) passed 18/18 selected native and 8/8 containment cases, without browser or economic jobs, in approximately 30 seconds of native verification (runner allocation excluded).
