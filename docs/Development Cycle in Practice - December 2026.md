# Development Cycle in Practice
## A retrospective of Mortifacture's owner-led, multi-conversation workflow

**Date:** 7 December 2026  
**Period examined:** 4–7 December 2026, especially the W1–W3 portrait-interface and diagnostic work, and the concurrent Thermal economic design cycle.  
**Purpose:** A personal reference for the owner when designing workflows for future projects.

> **Status: descriptive, non-governing retrospective.** This is neither an amendment to Mortifacture's development constitution nor a new set of instructions for agents. It records a particular way of working, its benefits, departures from the written plan, and its observed weaknesses. The governing documents remain unchanged. Observed practice is distinguished from suggested adaptations for other projects.

## 1. What the workflow became

Mortifacture is a solo-developed incremental game. During this period the owner retained creative control, played the actual game, reviewed interactive design studies, and directed changes to the player experience. Instead of acting as a traditional team lead managing several human developers, the owner worked through a coordinating ChatGPT conversation and a collection of specialized conversations with distinct assignments.

The most useful practical pattern was not autonomous implementation for as long as possible. It was a repeated exchange of **small, explicit decisions and durable evidence**:

- The owner noticed a problem or expressed an intention.
- The Development Lead interpreted the problem in the context of the current project, inspected the evidence, and identified the appropriate specialist or worker.
- The Lead published an assignment on GitHub and provided a short prompt for the owner to relay to the appropriate conversation.
- That conversation performed its bounded work and published the result to the linked issue or pull request.
- The owner returned to the Lead, sometimes with only a short message such as “ready” or “status.”
- The Lead recovered the current reports, checked the candidate and dependencies, synthesized the findings, and released the next eligible assignment.
- The owner intervened where a creative, economic, experiential, spending or other consequential decision required their judgment.

These exchanges formed a shared working system without assuming that separate chats could communicate with each other or run continuously in the background. GitHub served as the durable project record, and the owner served as the actual relay between conversations.

The cycle did not have to wait for all work to finish before anything else could begin. Implementation was serialized where source ownership or dependency boundaries required it, while unrelated design and investigation could proceed independently.

### The important distinction

The owner has expressed satisfaction with the way development is currently organized. That is evidence about the development experience, not evidence that Mortifacture's gameplay is already satisfactory. In fact, the repeated rejection of the existing Thermal economy is a particularly useful example of the workflow exposing a real product problem rather than concealing it behind technical progress.

## 2. Roles as actually used

| Role | Practical contribution in this period |
| --- | --- |
| Owner | Supplies creative direction and direct playtest feedback; approves important design choices and visual references; relays prompts; runs local native checks when necessary; accepts or rejects the player-facing result. |
| Development Lead | Maintains continuity, priority, candidate identity, scope, evidence and handoff gates. Reads reports and diffs, resolves conflicting recommendations, records decisions, prepares prompts, and decides which work can proceed independently. |
| Implementation Worker | A ChatGPT conversation working through the repository connector: implements bounded source changes, creates draft PRs, prepares local test commands, runs adapted checks where possible, diagnoses native results supplied by the owner, and publishes exact successor revisions. |
| Game Director | Examines whether a mechanic earns its place in the experience, identifies unnecessary concepts or interactions, and proposes simpler alternatives without treating numerical feasibility as enjoyment. |
| Systems Economist | Models paid production, investment costs, opportunity costs, growth, strategic alternatives, and counterexamples. Iterates candidate laws in response to owner direction rather than treating an earlier proposal as final. |
| Technical Architect | Investigates source-level feasibility and invariants. For example, identified why hidden-tab time was lost and proposed deterministic reconciliation without replacing the scheduler. |
| UX Design Worker | Produces interactive portrait design studies and reusable visual/interaction patterns before implementation of materially new player-facing behavior. Work can be delegated under the Director's experience remit without creating a second roadmap. |
| Independent Auditor | Independently examines the actual implementation and evidence, challenges claims of readiness, identifies concrete counterexamples, and gives a disposition rather than merely endorsing the author's report. |
| Research Specialist | Available for consequential external research; not a mandatory participant in every UI or economic correction. |
| Codex | Retained as an execution resource for work with a material native-environment advantage. The W1–W3 and recorder handoffs examined here report no Codex usage or hosted CI execution for those assignments. |

The important departure from the original division of labor was the practical use of a dedicated **Implementation Worker** rather than sending every implementation milestone to Codex. The worker could do source work through GitHub, but could not necessarily execute the actual native environment. The owner's installed local tools supplied that missing evidence. This was an operational adaptation, not proof that one model is universally more effective or cheaper than another.

## 3. How a cycle actually moved

The recurring pattern had four interleaved tracks, not a rigid sequence of identical meetings.

### Product and design track

Owner feedback established the problem. The Lead selected relevant specialists, requested alternatives and evidence, and synthesized their conclusions into a decision. A high-level design approval could precede numerical calibration. A visual approval could freeze artwork while leaving mechanical details open. New owner direction could revise an existing assignment before any code was changed.

### Delivery track

A bounded implementation dispatch named the exact base, permitted changes, protected behavior, and definition of completion. The worker published a playable candidate as a draft PR and supplied the exact commit and available evidence. The owner used a standalone HTML build rather than needing a full development environment merely to play.

### Evidence and acceptance track

The worker distinguished adapted engine/source checks from actual browser execution. The owner supplied local native output or a playtest export. The Lead checked the published candidate and changed paths; independent review examined semantic correctness. A correction could be confined to a specific defect or test rather than reopening the milestone.

Acceptance was recorded for a named candidate and a particular kind of evidence. The accepted ordinary candidate could become a stable base even while still unmerged. It was not equivalent to release authorization or proof of enjoyable gameplay.

### Parallel investigation track

While implementation or local verification was outstanding, the Lead could commission independent economic, experience or architectural investigation. These investigations produced proposals rather than silently altering the implementation. Their results were later reconciled into a coherent assignment or owner decision.

A practical depiction:

```text
Owner observation / creative intention
                  |
                  v
         Lead: classify, prioritize,
          identify exact evidence
                  |
          +-------+--------+
          |                |
          v                v
   Bounded delivery     Targeted design /
   on one base          investigation
          |                |
          v                |
   Candidate + PR          |
          |                |
   Native / human check    |
          |                |
   Independent challenge   |
          |                |
          +-------+--------+
                  v
       Lead synthesis / owner decision
                  |
        accepted pin or narrow revision
                  |
               repeat
```

This describes a recurring relationship, not a requirement that all boxes be visited in every iteration. A correction may go directly back to its writer; an experiential question may require no implementation; an investigation may finish while another candidate remains under review.

## 4. Concrete episodes

### A. Recovering from a visually unsatisfactory direction

The project did not preserve an interface redesign merely because it had been implemented. A history-preserving rollback restored the pre-UX-A schema69 baseline on develop. The approved portrait artwork subsequently became a concrete visual destination, with separate implementation milestones for the Workshop (W1), Thermal Transmutation (W2) and Thermal Conduction (W3).

Rather than asking a new implementation conversation to reinterpret an aesthetic description, the Lead linked the exact approved interactive SVG/HTML sources. This helped separate fidelity to the owner's preferred artwork from correctness of the underlying state and commands. For W3, the mockup's historical numbers were not treated as current game law.

The Lead also made a coordination error: it temporarily conflated the pending revised post-Transmutation functional UX with the already approved Conduction artwork. The owner corrected this, and the Lead recovered the exact Conduction source and restored W3 to the queue. Preserving the original approval made correction possible without another full visual design round.

**Evidence:** [rollback baseline](https://github.com/Vazhi/Mortifacture/commit/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d); [W1](https://github.com/Vazhi/Mortifacture/pull/72); [W2](https://github.com/Vazhi/Mortifacture/pull/76); [Conduction sequencing correction](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7459776760); [approved Conduction source](https://github.com/Vazhi/Mortifacture/blob/cbeb8f9116758abf719629983e21f111b8ba4692/design-reference/thermal-conduction.html).

### B. Establishing stable pins without requiring a merge

W1 was accepted at `66522252bb885dbc46b18c2935640b357b4c985c` following the owner-operated native gate. W2 was built on that ordinary candidate and ultimately accepted at `918fb81d08eacf49f53bb9b0ca1763524d9f27f9` after native verification, explicit owner acceptance and independent review.

The ordinary work remained in draft PRs rather than being automatically merged into develop. The Lead recorded a stable candidate for the next dependency and explicitly released it. This let a subsequent worker use a reproducible base without confusing review readiness with integration or release approval.

A recorder assignment initially returned HOLD when its prerequisite had not yet been released. After the Lead published stable W2 acceptance, the port proceeded. This demonstrates that a prepared assignment and an active assignment were different things.

**Evidence:** [W1 stable disposition](https://github.com/Vazhi/Mortifacture/pull/72#issuecomment-7455984119); [W2 independent audit](https://github.com/Vazhi/Mortifacture/pull/76#issuecomment-7469360348); [W2 stable disposition](https://github.com/Vazhi/Mortifacture/pull/76#issuecomment-7469379017); [recorder prerequisite HOLD](https://github.com/Vazhi/Mortifacture/pull/75#issuecomment-7469324980); [release](https://github.com/Vazhi/Mortifacture/pull/75#issuecomment-7469379449).

### C. Keeping diagnostic instrumentation out of the ordinary game

The engagement recorder was developed on separate development-only candidates. Its export combined canonical game state and engagement evidence while preserving compatible saves and distinct attempts within a build version. It was ported onto accepted ordinary versions, not used as the source of the next ordinary gameplay branch.

The W2 diagnostic successor was accepted at `0de71c7438fa39471577206096c4cd637427ad12`. The Lead independently verified that the ordinary W2 files were unchanged and exactly five diagnostic files were added. Native evidence and actual owner exports were examined before acceptance.

An unexpected benefit of the paired ordinary/diagnostic testing was the discovery of an ordinary UI rendering exception: editing a sole refiner's allocation from zero back to one caused the same failure in both variants. That localized the defect to the ordinary interface rather than the recorder. The Lead accepted the recorder for its bounded purpose and assigned the ordinary defect to the forthcoming W3 replacement, avoiding a second writer or a temporary redundant patch.

**Evidence:** [W1 recorder acceptance](https://github.com/Vazhi/Mortifacture/pull/75#issuecomment-7458337932); [paired native reproduction](https://github.com/Vazhi/Mortifacture/pull/77#issuecomment-7470542210); [W2 diagnostic acceptance](https://github.com/Vazhi/Mortifacture/pull/77#issuecomment-7470821690).

### D. Native evidence and independent review exposed different problems

W3 demonstrates the distinction particularly clearly.

The original playable implementation was followed by three test-only revisions: one updated selectors for the retired legacy UI, one corrected an order-sensitive serialization comparison and reduced a very large paid fixture, and one corrected a CSS-transformed text assertion. The final native continuation passed on `ab47fd7a202ec054f0c4da25aec6fcc30b0cbce6`. Previously passed checks were reused because the production files were unchanged; the owner did not have to rerun all suites for every test-only revision.

The worker's final report and the owner's visual acceptance did not end the independent review. The Auditor then identified a source-level provenance defect: if a historical Conduction receipt is inspected while a new recommissioning operation is active, the renderer can combine the historical proof with the new participants and progress. That is a concrete conditional source counterexample, not a reproduced native occurrence in the owner's playtest. The Auditor recommended a narrow revision.

At the retrospective cutoff, this independent finding remains unresolved in the Lead checkpoint. W3 has native and owner acceptance recorded, but not final stable closure. The fact that review still had a consequence after green tests is evidence of its practical value.

**Evidence:** [native W3 closure](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472084459); [owner acceptance](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472237359); [independent REVISE recommendation](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472259388).

### E. Owner feedback changed the economic questions

The owner repeatedly rejected the existing Thermal economy as waiting-dominated. Rather than using the successful interface work as evidence that this had been solved, the Lead retained it as the main unresolved product problem.

The engagement recorder and ordinary save records made the complaint more specific. In one continuation the owner spent 356,194 ms in seven hidden intervals; all seven advanced simulation by zero. The record also contained three effective player commands, all personal mana upgrades, and no new refiner or Conduction attempt. These are observations about the recorded session, not a measurement of attention or enjoyment. Source inspection showed that hidden time was deliberately discarded.

The Architect investigated elapsed-time reconciliation while W3 was progressing. The Director separately examined whether the proposed Thermal extraction pilot justified a distinct concept. The Economist proposed stronger personal mana growth. The owner then reframed the question: the lich and pilot should reinforce each other, with neutral mana development remaining family-agnostic, Thermal development contributing to burst delivery, and pilot investments inherited by post-Conduction industrial capability.

Later playtest feedback identified costly refiner recruitment, unclear lineage benefits, and redundant allocation acknowledgments. The Lead grouped the interdependent economic questions into one Economist assignment rather than commissioning isolated balance fixes, and grouped resource discovery, lineage previews and allocation interaction into a targeted UX assignment.

At the cutoff the Economist has published a new consolidated candidate and an owner-approved lineage-principle addendum. Specific coefficients and the complete revised economy remain separate decisions; no revised playable economic implementation has been established by these reports.

**Evidence:** [playtest witness](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470785476); [Director extraction assessment](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470900328); [Architect background progression](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470958712); [owner holistic mana direction](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7471752672); [lineage evidence](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472170575); [consolidated Economist assignment](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472199742); [UX assignment](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472200164); [new economic proposal](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472317858); [lineage addendum](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472447912).

## 5. Intended workflow versus observed practice

The written [Hybrid Development Cycle](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Hybrid%20Development%20Cycle.md) (especially H2, H3, H5–H8), [Development Lead Prompt](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Development%20Lead%20Prompt.md) and [Verification Policy](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Verification%20Policy.md) are the comparison baseline.

| Written intention | Observed practice and significance |
| --- | --- |
| ChatGPT handles planning and review; Codex handles implementation requiring native execution. | A dedicated ChatGPT Implementation Worker handled much of the source work. Native evidence came from owner-operated tools; adapted checks were reported separately. This exercised the written capability-routing flexibility more broadly than its primary division of roles. |
| Consult the relevant specialist perspectives, synthesize a milestone, execute, publish PR, then boardroom. | Specialist involvement was highly selective. UX studies became their own approval surfaces. Focused independent Auditor closure often replaced a broad boardroom for narrow UI work. Substantive counterexamples were useful; a full roster was not always useful. |
| One primary implementation, independent work while blocked. | Ordinary gameplay and diagnostic candidates formed distinct chains. Read-only and design assignments advanced in parallel; dependent writes waited for exact stable pins. |
| Issue #37 is the rated canonical backlog, with explicit numerical scoring. | #37 was used intensively as a compact checkpoint and dispatch ledger, while #54 housed detailed Thermal evidence. Recent priority decisions were predominantly explained qualitatively. This sample does not establish that the full weighted backlog was maintained on each cycle. |
| Early playable PR, proportionate verification, distinct human acceptance. | This was substantially followed. Repeated owner-native runs were nevertheless more frequent than the written aspiration of batched, non-routine requests. Test-harness mistakes caused avoidable friction. |
| Native implementation resources are finite, with explicit spending and stopping rules. | Local direct execution and connector-based work substituted for routine use of hosted CI and Codex during these assignments. There is no measured cost comparison for the alternatives. |
| Preserve human acceptance and do not infer gameplay success from automated checks. | The owner repeatedly rejected the old economy despite passing UI tests. Design, artwork, technical, diagnostic, experiential and merge gates were tracked independently. |
| Heartbeat/monitoring when actually supported, otherwise resume checkpoints. | The owner invoked each conversation and relayed prompts. The Lead recovered the current reports at natural checkpoints. No continuous inter-chat coordinator or autonomous hourly monitor is demonstrated. |

Many of these differences are permitted adaptations within the written framework, not violations of it. Others expose gaps between aspiration and practice. They are worth preserving as observations rather than rewriting governance to declare every observed behavior correct.

## 6. What appears to work well

**A single decision-making center with distributed expertise.** The Lead did not need to perform all analysis itself; it could compare specialists' conclusions and maintain a coherent product direction. The owner could focus on the consequential decisions. The specialists had recognizable responsibilities rather than independently inventing roadmaps.

**Durable, exact handoffs.** A PR, issue comment, commit SHA and approved reference were much more useful than a long account of what a prior conversation remembered. The owner could resume with a short status message, and the Lead could recover the actual state. Short relay prompts linked to complete, durable assignments.

**Approval at the appropriate level.** The owner could approve an artistic reference, a mechanical principle or a clock policy without implicitly approving every coefficient, implementation, release or subsequent feature. This allowed a design to evolve while preserving decisions that had already been made.

**Independent challenge with consequences.** The Auditor was not simply another source of encouraging opinions. Its finding on W3 illustrates why narrow independent semantic review is valuable even after a successful native check. The Lead could return a small defect to the responsible writer instead of ordering a comprehensive rewrite.

**Parallel useful work without parallel uncontrolled edits.** While the owner tested a candidate, the Director, Economist and Architect could address the next unresolved design problems. Their reports did not change the live implementation automatically. The accepted source chain and the diagnostic chain had separate ownership and purposes.

**A feedback path from use to design.** A complaint about boring waiting became an investigation of recruitment costs, mana-generation growth, material conversion and actual progression. A complaint about tab pauses became a clock investigation. A question about lineage prompted analysis of actual purchases and marginal returns. This is closer to product development than merely implementing a fixed feature list.

These are qualitative judgments about the observed workflow. They are not experimentally established productivity gains.

## 7. Weaknesses worth remembering

- **Owner relay remains a real cost.** The owner still has to invoke the appropriate conversations, paste prompts, run commands and convey results. A durable shared record reduces repetition but does not create automatic communication. Prepared assignments can be superseded before they are sent.
- **Testing can become the critical path.** In W3, old selectors, JSON key ordering and CSS text transformations interrupted native runs. A well-designed fixture and concise error output can reduce this burden; repeatedly asking the owner to run expensive tests is not an ideal default.
- **Exact artifacts must be discoverable.** Ordinary and diagnostic builds can look similar while containing different work. Opening a stale file or failing a preceding shell command can prevent the intended candidate from launching. Approval should name the actual artifact, not merely the milestone title.
- **Parallel analysis can outpace integration.** Several valuable reports may arrive before the Lead has resolved the previous dependency. The remedy is synthesis and consolidation, not a permanent increase in the number of open assignments.
- **Interface progress can crowd out the actual product problem.** W1–W3 improved presentation, and recorder work improved evidence, yet the owner still found the economy boring. More polished UI or better measurement was not itself the intended economic outcome.
- **Stable draft stacks create later integration obligations.** Exact accepted pins allow work to continue before merge, but eventual integration, compatibility and release evidence remain separate tasks. A chain of draft PRs is not a released product.
- **Ambiguous approvals need careful attribution.** A short “approved” can refer to more than one proposal. In this period the Lead recorded a combined W3 visual/background-clock approval after explicitly identifying two outstanding decisions. A future workflow may benefit from short named decisions when consequences differ.

## 8. A model to adapt for future projects

The following is a suggested abstraction derived from the observed workflow, not a Mortifacture requirement or a claim that it fits every project.

### Start with the authority structure, not the number of agents

Define who decides what the product should be, who coordinates, who writes, who independently challenges, and what evidence is available. In a small project, some roles can be combined. Add a separate specialist conversation only when independent reasoning, distinct expertise or independent execution materially improves a decision.

A future project could begin with an owner, a Lead, an implementation conversation and a reviewer. The need for economic, UX, architecture or research specialists depends on the product.

### Give the project one durable shared record

A repository, issue tracker or equivalent work system can hold the shared truth. Keep a compact current checkpoint separate from detailed findings. Link stable artifacts instead of repeatedly pasting whole specifications into every conversation.

The owner should be able to return after an interruption and establish:

1. What outcome is currently being pursued?
2. What exact version is under consideration?
3. Who owns the next change?
4. What is verified, accepted, blocked or merely proposed?
5. What decision or evidence is needed next?

### Use a small assignment and handoff format

A reusable pattern based on the actual relay prompts:

```text
Role:
Problem / desired outcome:
Current artifact or base revision:
Relevant approved decisions and source references:
Scope and protected boundaries:
Deliverable and publication location:
Decisive evidence needed:
What must not be changed or spent:
Stop / handoff condition:
```

A useful returned report answers the corresponding questions: what changed, exact artifact, what was actually executed, what remains unverified, findings and alternatives, recommendation, and next dependency.

A link to the durable assignment is often enough in the relay prompt if the receiving conversation can retrieve it. Otherwise the prompt needs to carry the relevant context itself.

### Separate the acceptance questions

For a game, the questions were visual fidelity, functional correctness, mechanical value, experiential success, evidence integrity and integration/release authority. Other projects may need analogous distinctions: a document can be factually correct but not useful; a data pipeline can produce valid data but not answer the business question; a tool can work in a test fixture but not fit the user's actual workflow.

Treat these as independent questions rather than one generic completion flag. Not every task needs all gates, and not all failures require reopening previous approvals.

### Use concurrency for independence, not activity

A writer working on a candidate and a specialist investigating an independent future problem can make progress without conflict. Multiple writers changing the same dependency need explicit coordination. When a prerequisite is unresolved, a prepared task can remain inactive while another independent task proceeds.

If direct agent communication or native execution is unavailable, the workflow needs an honest relay or execution arrangement. It should not pretend that an assignment was delivered, a browser ran, or a background agent continued working when none of those events is established.

### Evaluate the workflow against the product outcome

Measure whether the owner can make better decisions with less avoidable coordination, whether work survives interruptions, whether meaningful mistakes are discovered, and whether the actual product improves. Counts of commits, tests, documents and agents are at most supporting evidence.

The particular arrangement that works during a game prototype may be unnecessarily elaborate for a small writing project, or insufficient for a multi-user production system. Retain the transferable mechanisms; adapt the roles, tools and gates to the real task.

## 9. Conclusion

The distinctive practical achievement of this period was a **human-directed, evidence-linked development loop**: separate conversations could specialize, report through a common repository, and make progress on distinct questions while the Lead maintained continuity and the owner retained creative authority.

The workflow was not autonomous, frictionless, or proven superior by a controlled comparison. It generated meaningful implementation and diagnostic progress, surfaced errors, and preserved the owner's ability to reject an unsatisfactory result. Its strongest feature is that it can change direction when the product itself provides evidence that the plan was wrong.

For a future project, that is the useful model: distributed work, a shared record, one coherent direction, precise handoffs, independent challenge, selective execution, and a continuous return to the owner's actual objective.

---

**Evidence boundary:** This retrospective draws on the repository's written governance, the published PRs and issue-comment history, and the owner's development/playtest conversations. Worker-reported native runs, actual exports and economic arithmetic are identified as such. It does not constitute an exhaustive audit of every conversation, a measurement of active playtime, an independent reproduction of native tests, a quantified cost/efficiency analysis, or a claim that all listed work is implemented. The cutoff includes the independent W3 revision recommendation and the latest retrieved Economist addendum. The source record can subsequently change; this is a dated snapshot, not a live status tracker.
