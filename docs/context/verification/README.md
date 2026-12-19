# Build and verification

The current native entrypoint is [scripts/local-ci.sh](../../../scripts/local-ci.sh). From a checkout, use `scripts/local-ci.sh smoke` for native/build or `scripts/local-ci.sh full` for native + Chromium. Install the pinned Playwright dependency and Chromium for browser checks. [Prototype instructions](../../../prototype/README.md). GitHub Actions checks current code changes using the same entrypoint. No owner transcript or connector-based file reconstruction is required.

[Architecture-first evidence](policy/evidence.md), [test selection](policy/test-selection.md), and [human playtesting](policy/playtest-first.md). Distinguish technical verification from enjoyment. Record exact candidate and real output; failures remain actionable until resolved.
