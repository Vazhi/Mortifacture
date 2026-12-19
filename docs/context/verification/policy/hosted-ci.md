## Actions budget: local-first, owner-approved remote execution

Owner reported approximately 90% of the 2,000 monthly GitHub Actions minutes consumed on December 1, 2026. Treat the approximately 200 remaining minutes as a reserve, not a development allocation. No automatic Actions runs on ordinary commits, PR opens/reopens/synchronizations or main pushes in the active workflow. Do not start, rerun, label for CI, or dispatch any hosted runner without explicit owner approval of the scope and anticipated maximum runner minutes. A generic "continue" does not authorize hosted execution. Do not use account-wide credits, self-hosted infrastructure or paid alternatives without permission. This constraint remains in force after the quota resets unless changed by the owner. Additional purchased Codex credits or emergency reserves are not authorized by ordinary development; do not request them for routine tasks. Owner-started sessions may use their available included allowance under the hybrid allocation policy.

Use existing native test sources and deterministic build checks in an available non-Actions runtime (Node or a clearly identified equivalent JS evaluation), preferably before committing; test only the affected invariants. Browser checks can be run in an available local browser environment or deferred to an owner-approved integration checkpoint. Record the exact execution environment, actual results, and any untested browser/platform or integration scope. Never mislabel flattened JS checks as actual Node or browser results. If remote evidence is unavailable, explicitly carry it as pending, do not block unrelated work. Do not require a hosted run to validate a change to the CI policy itself.

## One opt-in workflow and five scopes

Owner instruction (2026-12-03): ask for permission before each hosted CI run. A specific affirmative reply authorizes **one** run for a stated candidate SHA, scope and estimated upper runner-minute budget; a retry or different candidate/scope needs new permission. Do not infer consent from "continue", code approval, prior CI authorization or remaining quota. Checking an existing run and reading logs are read-only and do not require a new authorization.

| Scope | Coverage |
| --- | --- |
| Smoke | Syntax, standalone parity, containment and representative native checks. |
| Browser | Syntax/build parity and Chromium portrait smoke; no duplicate native suite. |
| Full | Current native and Chromium/Firefox browser suites. |
| Economy | Existing economic diagnostics without duplicate native/browser suites. |
| Release | Full verification and economic evidence; not human acceptance. |

Two opt-in routes use the same workflow (`.github/workflows/conversion-opening.yml`):

- Owner manual: Actions → Integrated industrial economy D-R.13 → Run workflow, select workflow from main, enter candidate branch or exact SHA and scope. No gameplay is merged into main merely to register the workflow.
- Assistant after explicit owner approval: read `ci/approved` head; create a single new request commit on that branch containing only `.github/ci-request.json` with schema `mortifacture-ci-request-v1`, exact 40-hex candidate SHA, allowed scope, unique requestId and concise approval reference. Advance with expected-head lease, no skip-CI annotation on the request commit. The push trigger is limited to this exact branch and file. Do not use this branch for ordinary development, modify the workflow to bypass approval, or automatically retry missing/failed runs. Verify that the candidate belongs to the intended repository development history before requesting it. Query the request commit's push runs; the job logs identify the actual candidate SHA. The request branch is infrastructure, not a gameplay branch or acceptance artifact.

No PR label trigger, normal development commit trigger, scheduled job or automatic retry in the active workflow. Main's historical workflows are manual-only; historical development refs are unchanged and must not be used for routine development. Both paths use read-only repository permissions, no persisted checkout credentials, a single runner and validated scope; existing job timeout 25 minutes is an absolute limit rather than a cost estimate. No CI run is authorized by installing or updating the dispatcher. Actual trigger delivery must be verified on the next separately approved run; if it fails, report it and use owner manual dispatch rather than repeating. No Codex budget change.

