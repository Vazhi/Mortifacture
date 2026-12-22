---
name: mortifacture-review
description: Review or audit Mortifacture code, proposed designs, technical evidence, repository structure, workflow skills, and development efficiency. Use for Review, Audit, or Evaluate when the request seeks a judgment grounded in evidence; not for implementation, integration, or planning.
---

# Review Mortifacture

Deliver a decision-relevant assessment, not a second implementation cycle. Review is read-only unless the owner separately authorizes changes.

## Establish the review target

- Resolve the actual object and scope from the request and conversation: a candidate, decision, design, skill, playtest evidence, or workflow. For continuation recover the existing review and unresolved findings.
- Read current `AGENTS.md` and applicable authority from the main branch of `Vazhi/Mortifacture`. Pin the target's exact ref, diff, or document version. Use current coordination pointers if active scope matters; do not substitute main for an explicitly selected candidate.
- Follow `docs/context/review/README.md` and applicable task routes. For non-code reviews, select the relevant policy and actual artifact, not gameplay source by default. Establish a missing reusable task route only under existing policy; propose rather than publish route changes during a read-only review.

## Inspect and challenge

1. Compare the requested outcome and applicable canonical requirements with the actual changes. Inspect relevant definitions, callers, and effects, not unrelated role folders or full generated artifacts.
2. Prioritize plausible material failures: scope drift, inconsistent authoritative state, unpaid effects, incorrect resource or identity accounting, time/replay errors, misleading controls, and actual player value, as applicable. For workflow or skill reviews, check activation, authority, task boundaries, retrieval overhead, state recovery, and completion against observed work.
3. Inspect exact-candidate evidence. Distinguish reported tests, directly inspected results, actual reruns, and human experience. Load milestone acceptance and evidence policies only for relevant gameplay integration, experiential acceptance, or release-readiness questions; otherwise use the review guide and target-specific evidence. Reuse valid evidence; run focused additional checks only when they can resolve consequential uncertainty. Do not require historical suites or invent performance metrics.
4. Identify concrete counterexamples or missing decisive evidence. Separate observed defects, plausible risks, and unresolved questions. If an evidence gap cannot be closed with available capabilities, state the limitation instead of claiming a failure or a pass. Describe self-review as such; claim independent review only when actually independent.

## Disposition

Lead with the decision: acceptable, acceptable with nonblocking corrections, blocked by material findings, or insufficient evidence. Prioritize findings by consequence; include precise source or diff references, why each matters, supporting evidence, and the smallest justified correction. Distinguish integration readiness from human acceptance.

Report material blockers separately from backlog and optional improvements. For efficiency reviews, distinguish observed retrieval/rework from unmeasured token, time, or throughput savings. Do not manufacture dissent or expand review scope to justify more work.

Stop once the requested judgment is supported. Do not fix, merge, or close work as part of a read-only review. If corrections are approved, select the workflow matching the actual work, or use existing task routes when no skill fits. Do not repeat review of unchanged evidence.
