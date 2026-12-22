---
name: mortifacture-integrate
description: Integrate verified Mortifacture checkpoints, commit completed work, merge approved candidates, and reconcile repository trackers. Use for Commit, Merge, Integrate, or Close completed work when changes already exist; not for implementing missing mechanics, general review, or promoting an unaccepted build.
---

# Integrate Mortifacture

Deliver a coherent, verified repository checkpoint. Integration is not evidence that all requested gameplay is finished or accepted.

## Recover the candidate

- Read current `AGENTS.md` and `docs/context/shared/authority.md` from main in `Vazhi/Mortifacture`; follow live coordination pointers. Resolve the requested integration boundary and any owner restrictions.
- Identify the actual working changes, candidate branch/PR, exact head and intended base. Recover existing verification and unresolved findings. Inspect the actual diff for scope and unintended changes. For changed generated artifacts, prefer hashes, deterministic build parity, and compact diff summaries; retrieve full content only to resolve material discrepancies. Do not merge unrelated open work or reconstruct historical candidates.
- Distinguish completed implementation, technically verified provisional checkpoints, pending human acceptance, and unfinished scope. For gameplay integration apply relevant `docs/context/review/policy/acceptance.md` and milestone evidence; for documentation-only changes use proportionate content and diff checks.

## Verify and integrate

1. Confirm applicable evidence matches the candidate and its dependencies. Reuse valid native results using `docs/context/verification/README.md`; rerun affected checks if changes invalidate them. Check unresolved material findings and any required independent review. Never infer a pass from a skipped, pending, unrelated, or failed run.
2. Use available native Git or repository tools. Publish coherent uncommitted changes with accurate messages and verify exact contents and diff. Check expected base/head immediately before mutation; use guarded ref updates or expected-head merges where supported. If the target moved, reconcile actual changes rather than forcing the operation. Verify the combined candidate before integration whenever base changes materially affect behavior or dependencies; reuse evidence only where it remains applicable.
3. Integrate within current authority without redundant approval. Verify the resulting ref, merge/closure status and tree or diff. Confirm the integrated result matches the verified candidate in relevant behavior and dependencies. If an unexpected mismatch occurs, report it immediately, contain the discrepancy, and obtain appropriate evidence before claiming verification. Preserve stable unless owner acceptance supports promotion.
4. Reconcile live checkpoint and affected scope records with the actual integrated commit and evidence. Close only genuinely completed items; keep unfinished work and deferred checks explicit. Do not bulk-close stale work solely because it is old or because a PR merged. Preserve unrelated changes and records.

## Completion and recovery

Report the exact integrated commit/PR, evidence, completed scope, remaining blockers and deferred human validation. For documentation-only changes, do not imply gameplay verification. If integration is blocked, preserve the candidate, state the precise unmet prerequisite and stop or transition to an authorized corrective workflow. Do not silently expand into implementation. On continuation recover actual refs and tracker status before repeating any operation. Keep outputs compact; after two similar failures change approach or report the blocker.

Routine integration within implementation need not load a second workflow or create another approval gate. Use this skill when integration itself is the requested outcome.
