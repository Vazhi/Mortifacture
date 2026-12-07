# Development cycle in practice
## Mortifacture: a retrospective on coordinating a solo project with specialized AI conversations

**Observation period:** 4–7 December 2026, ending at the [owner approvals checkpoint](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7472238441).  
**Purpose:** a personal reference for the owner and a case study for designing future project workflows.  
**Status:** descriptive, non-governing. This document neither amends the Hybrid Development Cycle nor authorizes any task, implementation, integration, or expenditure.

### Executive observation

The useful development pattern that emerged is not simply a sequence of AI agents completing a prescribed checklist. It is an owner-directed, evidence-driven coordination loop in which a persistent Lead translates changing product judgments into bounded assignments, specialists investigate different dimensions independently, and one implementation writer produces a versioned candidate. The owner remains the actual user and creative decision-maker, rather than managing each technical operation.

The project increasingly works as several connected feedback loops rather than one uninterrupted implementation pipeline. A playable artifact can be under verification while economic design and interface design proceed elsewhere. A failed playtest can redirect the economic work without invalidating an accepted interface. A technical correction can finish without reopening the underlying design. Exact repository references, rather than the full contents of every previous conversation, make these distinctions recoverable.

The owner reports liking this working arrangement. That is evidence of satisfaction with the coordination experience, not proof of a faster development rate or a successful game economy. Pure Thermal gameplay remained experientially rejected at the end of this observation period.

## 1. Starting point: why the workflow changed

The written [Hybrid Development Cycle](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Hybrid%20Development%20Cycle.md) was adopted on December 4. It assigned coordination and conceptual work to ChatGPT and reserved Codex for material local execution advantages. Its objectives were validated gameplay advancement, controlled resource expenditure and reduced owner coordination.

The earlier attempts at prolonged autonomous execution exposed the difficulty of keeping one model session productive across an extended campaign. The [interrupted Codex session recovery](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7403529502) is a concrete example: a draft candidate survived, but allowance exhaustion interrupted broader verification before a final handoff. The written policy consequently emphasized finite assignments, early preservation and explicit stop conditions. Available evidence does not establish which particular operations consumed the allowance or whether every unfinished check was unnecessary.

The observed later cycle took the division of labor further. Routine implementation was handled by a dedicated ChatGPT Implementation Worker with repository access; native browser verification was performed on the owner's machine using prepared scripts. Codex was not routinely dispatched in the W1–W3 and recorder work examined here. The practical reason was capability and resource availability, not a conclusion that one model is generally superior.

## 2. The working organization

The project is still a solo project. The roles are persistent conversations with different responsibilities, not employees or a group of agents known to be communicating autonomously.

| Role | Function in the observed cycle |
| --- | --- |
| Owner | Establishes vision, judges actual experience, approves consequential changes, runs local verification when required, relays assignments. |
| Development Lead | Maintains continuity, chooses priorities and dependencies, consolidates specialist findings, publishes scopes, reads reports, distinguishes acceptance states, prepares the owner's next prompts. |
| Game Director | Challenges whether a mechanic produces a worthwhile player decision or experience; recommends simplification, retention or removal. |
| Systems Economist | Converts qualitative goals into numerical proposals, examines competing investments, paid resource flows, scaling and alternative strategies. |
| Technical Architect | Investigates real source constraints, feasibility, scheduler behavior, compatibility and boundaries before a writer is assigned. |
| UX Design Worker | Produces reviewable interactive concepts and reusable source assets; translates mechanics and player goals into an understandable interface. This emerged as an operational specialization under the experience remit. |
| Implementation Worker | Implements one authorized slice, preserves approved assets and protected behavior, publishes draft PRs, prepares verification and diagnoses failures. |
| Independent Auditor | Challenges actual changes and evidence from a separate conversation, identifies material defects or residual risk, recommends acceptance, revision or hold. |
| Research Specialist / Codex | Available when external research or otherwise inaccessible native execution can materially change a decision. Not obligatory participants in each recent slice. |

The Lead is the coordination hub. Specialists have different contexts and mandates but do not maintain competing roadmaps. A specialist's recommendation is not equivalent to a project decision.

### How work actually travels

The owner sends the Lead a question, feedback or short status request. The Lead checks the repository, synthesizes the result, records a full assignment on an owning issue or PR, and returns a short copyable prompt naming the receiving conversation. The owner relays the prompt. The specialist retrieves the durable assignment and publishes findings in GitHub. The owner tells the Lead that a report is ready; the Lead retrieves and evaluates it.

This arrangement has a useful asymmetry: the owner supplies intent and judgment, while the Lead handles most routing and reconciliation. It does not remove all owner effort. In particular, the owner must still initiate the interactions, relay prompts, run local commands when needed and report results. A published conditional assignment is not a running task. Separate chats do not automatically wake one another.

## 3. The actual cycle: overlapping loops

The following is a descriptive abstraction of repeated behavior, not a replacement set of mandatory steps.

```text
                        OWNER
               experience / intent / decisions
                          |
                          v
                    DEVELOPMENT LEAD
               inspect evidence / synthesize
                          |
              +-----------+------------+
              |                        |
      DESIGN & INVESTIGATION     BOUNDED IMPLEMENTATION
      Director / Economist       One ordinary writer
      Architect / UX             Exact accepted base
      (independent work)                |
              |                         v
       consolidated proposal       Draft PR + artifact
              |                         |
       owner decision / UX       Native evidence + audit
              |                         |
              +------> Lead disposition <------+
                          |                     |
                          v                     |
                  accepted playable pin         |
                          |                     |
            diagnostic successor / playtest ----+
                          |
                   new owner feedback
```

The sequence is not strictly linear. The design work for a later economic change can proceed while a presentation milestone is under review. Conversely, implementation must wait when its own fundamental design or technical dependency is unresolved.

For example, after W2 was accepted, the Lead authorized a separate diagnostic port and then W3. While the W3 writer worked, the Game Director examined extraction's purpose and the Architect investigated hidden-tab progression. Neither investigation required editing the W3 branch. After the W3 native gate, the next Economist proposal, UX design and independent audit were dispatched in parallel. See the [W3 release and parallel assignments](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470822672) and [later consolidated checkpoint](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7472200647).

The concurrency boundary is important: independent thought can overlap, but ordinary source ownership is kept exclusive. Parallel assignments are selected for lack of conflicting dependencies, not simply to maximize the number of busy conversations.

## 4. Four practical feedback loops

### A. Owner experience changes priorities

An early gameplay build could pass mechanical checks while failing to engage the owner. Instead of treating completion or successful progression as enjoyment, the owner reported that the game could largely be played by waiting for resources and increasing mana generation.

The [December 6 playtest rejection](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7457737021) was specific: expensive refiners, little apparent benefit to concentration, and most systems ignorable. The export supported a pattern dominated by mana upgrades and refiner recruitment. It did not measure thinking or establish that every inactive interval represented boredom.

The Lead combined that feedback with the Economist, Architect and Auditor findings in an [amended mechanical motion](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7457801168). The owner [approved an experimental direction](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7457839590), rather than certifying every coefficient or authorizing immediate implementation.

The cycle later handled new questions without treating previous analysis as immutable: jointly calibrating personal mana and Thermal extraction, preserving investment across Conduction, considering flat recruitment and questioning lineage's marginal benefit. These questions were consolidated into [one Economist assignment](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7472199742) rather than four unrelated rebalances.

The transferable pattern is to convert direct user feedback into a precise decision problem, then investigate it. Evidence can explain the feedback and test a remedy; it cannot negate the owner's experience.

### B. Design is reviewed as an artifact before implementation

The owner explicitly rejected adding mechanics and buttons without a clear intended interaction. This led to an [explicit UX-led readiness gate](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7452199010): a function needs a worthwhile purpose, discoverable location, understandable cost/effect and appropriate states.

The team used interactive portrait SVG/HTML concepts, rather than only verbal interface descriptions. The owner could judge actual visual composition and interactions. In the Transmutation case, the owner identified abrupt needle movement; the [approved revised scene](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7458316647) used smooth animation, with reusable exact source preserved.

Implementation then reused the approved artwork and connected it to authoritative game state. Visual approval did not authorize importing obsolete fixture mechanics. Conduction's [approved reference](https://github.com/Vazhi/Mortifacture/blob/cbeb8f9116758abf719629983e21f111b8ba4692/design-reference/thermal-conduction.html) retained its distinct receiver ruler rather than copying the Transmutation gauge.

This approach also exposed a coordination failure: the Lead initially overlooked the deferred Transmutation scene and later conflated approved Conduction artwork with unapproved revised economic interactions. The owner corrected both. See the [W2 sequencing correction](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7457911714) and [W3 correction](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7459776760).

A useful future-project distinction is approval of visual direction, approval of interaction design, approval of mechanics, and acceptance of their implementation. They are related decisions, not interchangeable ones.

### C. Implementation is bounded, preserved and independently closed

W1, W2 and W3 illustrate the ordinary implementation stream. Each had a pinned base, a limited scope, a candidate PR and a separate decision about acceptance. Work could stack on a reliable draft without claiming that the entire branch stack had merged or that gameplay was finished.

| Milestone | Observed disposition at cutoff |
| --- | --- |
| [W1 Workshop, PR 72](https://github.com/Vazhi/Mortifacture/pull/72) | Stable ordinary pin 6652225, accepted. |
| [W2 Transmutation, PR 76](https://github.com/Vazhi/Mortifacture/pull/76#issuecomment-7469379017) | Stable ordinary pin 918fb81; native, independent and owner gates closed. |
| [W3 Conduction, PR 78](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472199291) | Candidate ab47fd7; native and [owner gates](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472237359) closed; independent audit pending. |

A worker reports what was executed and what remains prepared or unknown. The Lead compares exact revisions and, where appropriate, reads actual code. An independent reviewer checks consequential risks rather than merely repeating the author's assurances.

Acceptance is layered: the implementation exists, the native evidence supports it, the independent review closes material risks, the owner accepts the experience of that slice, and integration is separately authorized. The W2 Auditor's [minor stacked-dialog observation](https://github.com/Vazhi/Mortifacture/pull/76#issuecomment-7469360348) was documented without causing a new correction round. In contrast, a reproduced numeric allocation rendering exception was assigned to W3, where the affected interface was already being replaced.

The intended independent challenge is useful even when it recommends acceptance. It need not invent objections to justify the review.

### D. Diagnostic evidence is developed separately from the product

The engagement recorder became a distinct development-only stream, with isolated files and successive ports to accepted ordinary builds. The ordinary game remained free of recorder code. Its export eventually combined the canonical save with scoped diagnostic history, preserved compatible progress across builds, separated restarted attempts and distinguished event coverage from completeness.

The [W1 recorder acceptance](https://github.com/Vazhi/Mortifacture/pull/75#issuecomment-7458337932) and [W2 recorder acceptance](https://github.com/Vazhi/Mortifacture/pull/77#issuecomment-7470821690) establish the version-scoped arrangement. The W2 port added five diagnostic files without changing ordinary gameplay. A native parity investigation demonstrated that the sole-refiner input defect existed in both ordinary and diagnostic variants; the recorder was accepted while the product defect was routed separately.

This separation produced useful evidence beyond click counts. In the [continued W2 playtest record](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470785476), seven hidden intervals totaling about 356 seconds advanced the simulation by zero. The Architect subsequently [identified the clock implementation](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7470958712) that deliberately discarded hidden time, and proposed a bounded same-document reconciliation design. The owner approved that time policy; implementation remained queued.

The recorder did not solve boredom and its reported coverage was limited. Its value was making some previously ambiguous product behavior observable and separating implementation hypotheses from evidence.

## 5. Verification as it actually operated

There were three different kinds of technical evidence in frequent use:

- Repository inspection: actual changed paths, source identity, guarded command logic and exact revision comparisons.
- Adapted execution: actual engine or renderer logic exercised with mocks or an isolated JavaScript environment. Useful for finding problems and constructing witnesses, but not equivalent to running the real browser.
- Native local execution: the owner ran prepared Node/Playwright/Chromium tests, returned terminal output, and opened the standalone candidate for visual judgment. The worker interpreted the result and narrowed the next command when needed.

The [W3 verification history](https://github.com/Vazhi/Mortifacture/pull/78#issuecomment-7472084459) is instructive. Initial failures included a test referencing a removed legacy selector, serialized object key-order differences, and an assertion using case-sensitive presentation text affected by CSS. Three test-only successor commits resolved the remaining checks while leaving production unchanged. The completed W1/W2 and W3 assertions were reused rather than rerun wholesale. The final native commissioning witness passed.

This is both a strength and a cost. Distinguishing a broken assertion from a broken game avoided unnecessary source changes. However, the owner had to run several commands before closure. The Lead also found that its own environment could not perform native verification because it lacked direct GitHub access and Node Playwright. Native tests must not be claimed from source inspection, and a prepared test should not be treated as an executed one.

The eventual W3 witness required an overprepared legal fixture. It established functional commissioning, not acceptable pacing. A large automated game state does not substitute for a satisfying human progression experience.

## 6. Written intent versus observed practice

The formal document already permits many of these adaptations. The differences are primarily emphasis, routing and operational behavior, not necessarily contradictions.

| Written intended workflow | Observed working arrangement |
| --- | --- |
| H2–H3: Lead coordinates specialists and routes substantial implementation/native work to Codex. | A ChatGPT Implementation Worker handled substantial recent implementation; the owner supplied native execution. Codex stayed in reserve. |
| H3: recover, design, synthesize, implement, review, disposition, repeat. | The steps became interleaved across independent workstreams. Design and feasibility work could proceed while a different implementation awaited acceptance. |
| H2/H6: five specialist conversations and applicable boardroom perspectives. | An Implementation Worker and dedicated UX worker emerged; reviews often involved one targeted independent specialist rather than a full board. |
| H3/H6: functional, mechanical and experiential evidence. | Mockup approval, native pass, independent closure, visual/functional acceptance, economic experience and merge authorization became explicitly separate operational gates. |
| H5: one scored backlog, with 30/25/15/15/10/5 weights. | Issue 37 served as the running dependency/checkpoint index. The inspected recent checkpoints used qualitative priority and concrete blockers; a fresh full numerical tally was not observed at every boundary. |
| H4/H8: detailed finite Codex budget and execution envelope. | The latest ordinary assignments used explicit base, scope, exclusions and stop conditions, but did not use Codex's detailed usage envelope because they were not Codex dispatches. |
| H7: optional independent monitoring, otherwise recovery at checkpoints. | Progress was recovered at owner-initiated status/report turns. No autonomous hourly monitoring is established by this record. |
| H3: implementation PR then independent review. | This remained a useful invariant; review could run alongside the owner's local checks, but stable disposition depended on relevant evidence. |

See the pinned [written cycle](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Hybrid%20Development%20Cycle.md) and [Lead role prompt](https://github.com/Vazhi/Mortifacture/blob/0fe9ab7a95e7458d9c91b052273ce2cd73fed06d/docs/Development%20Lead%20Prompt.md). This table records a particular working period, not proposed edits to either document.

## 7. Why this arrangement appears to be useful

Several characteristics plausibly explain the owner's positive assessment. These are interpretations of observed behavior, not results of a controlled comparison.

**Continuity without one enormous conversation.** The Lead can recover the relevant issue, branch and decision without asking the owner to reconstruct everything. Separate specialist conversations retain domain context, while repository records preserve cross-conversation handoffs. They do not eliminate context limits.

**Reduced decision overhead.** The owner can say a report is ready, ask for status, reject an interface, or approve a bounded principle. The Lead turns that input into coordinated work and supplies the next prompts. This is more useful than requiring the owner to formulate every technical brief.

**Productive parallelism without conflicting edits.** Different questions can be investigated concurrently while a source writer remains exclusive. Blocking dependencies do not have to stall every kind of progress.

**A feedback loop that produces actual artifacts.** Approved visuals, playable builds, native checks and diagnostic records are more concrete than extended speculative design conversations. Early publication preserves work even if a session ends unexpectedly.

**Selective skepticism.** An Economist can challenge a proposal's scaling; the Architect can distinguish feasible behavior from an imagined mechanism; an Auditor can challenge implementation or evidence; the owner can reject an experience despite passing tests. The Lead reconciles these judgments rather than counting votes.

## 8. Friction and limitations worth carrying forward

- **Manual relay remains a bottleneck.** The owner starts sessions and sends prompts. Sometimes conditional prompts were sent before their prerequisites, or previous prompts remained unsent. Publishing consolidated replacement prompts and distinguishing prepared from active assignments helped, but there is no autonomous multi-agent orchestration here.
- **The Lead can lose accepted work in the queue.** The overlooked W2/W3 artwork is an example. Maintain a small explicit list of approved but undelivered outcomes, not only active technical tasks.
- **Tests can impose avoidable owner labor.** The W3 harness corrections show why native selectors, structural assertions and focused preflight deserve attention. Reusing evidence reduces duplication but does not remove the cost of the initial native run.
- **Over-sequencing can defer the real objective.** Presentation and diagnostics advanced while the existing economy remained waiting-dominated. The revised economy was repeatedly approved in direction, discussed and refined, but not implemented in the observed W1–W3 period. The next milestone should deliver a complete valuable loop, not merely the next technically convenient surface.
- **Approvals can be ambiguous.** The Lead sometimes interpreted a short approval as covering two explicitly presented decisions. The record should state that interpretation; a future workflow can identify consequential approvals individually when their scope is uncertain.
- **Stable does not mean merged or complete.** The recent ordinary and diagnostic candidates remained in a branch/PR stack. This supported iteration but creates future integration work. Diagnostic branches should not silently become production dependencies.
- **AI independence is limited.** Different conversations provide genuinely separate task contexts, but they may share model tendencies or errors. Their reports are evidence and arguments, not independent human expertise or a guarantee of correctness.

There is no measured comparison of elapsed development effort, model usage, owner time or defect rate before and after this arrangement. It is premature to claim quantitative productivity gains.

## 9. A model for other projects

A future project need not replicate Mortifacture's particular titles, number of conversations or verification gates. The transferable unit is a small set of responsibilities with explicit handoffs.

| Mortifacture responsibility | General project equivalent |
| --- | --- |
| Owner playtest and creative approval | User/customer judgment and product authority |
| Development Lead | Persistent coordinator and decision recorder |
| Director | Product/domain advocate |
| Economist | Quantitative or domain-system analyst |
| Architect | Feasibility, dependencies and technical invariants |
| UX Design Worker | Interaction design or artifact prototyping |
| Implementation Worker | Bounded builder |
| Independent Auditor | Independent critic, reviewer or evaluator |
| Recorder | Optional evidence/instrumentation layer, isolated as appropriate |

A reasonable starting experiment for another project would use only a coordinator, a builder and an independent critic, adding a domain specialist when a recurring class of decisions requires one. A research-heavy, writing or business project might need different validation artifacts instead of Git branches and browser tests.

The following reusable handoff format captures what made the short relay prompts work. It is a suggested starting point, not a new required template:

```text
Receiving role:
Decision or deliverable:
Authoritative source / current version:
What is already decided:
What remains open:
Scope and exclusions:
Evidence or acceptance criteria:
Where to publish:
Dependency / stop condition:
```

The owner can receive just a short prompt pointing to that full assignment. The returning report can contain the candidate or artifact identity, result, evidence, uncertainty, recommendation and next action. The coordinator then decides whether to accept, revise, hold, or dispatch the next bounded task.

For low-risk reversible work, reduce these fields and gates proportionately. For high-impact work, strengthen independent validation and authority checks. If a separate specialist or reviewer is not improving decisions, remove the role rather than retaining the appearance of a team.

## 10. Position at the cutoff

The owner had accepted the W3 visual slice, its native verification had passed, and independent W3 closure was still outstanding. The owner also approved open-game background progression and the principle that pilot investment carries into post-Conduction capabilities. The exact holistic mana formulas, flat refiner pricing, lineage changes and future interaction designs remained open. These were assigned for investigation, not already implemented.

The next significant outcome still needed to be an enjoyable revised Thermal progression, supported by actual playable evidence. The owner liking the coordination process is meaningful in its own right, but the process must remain subordinate to that product outcome.

**Closing observation:** the practical achievement is a way for a single person to direct a complex project through repeated, evidence-backed decisions without personally maintaining every specialist's working context. Its value depends on continuing to reduce coordination cost, preserve meaningful prior work and expose the next genuinely important uncertainty. It should be adapted when it stops doing those things.

---

### Evidence and scope note

This retrospective is based on the owner–Lead exchanges and the published project record, primarily [issue 37](https://github.com/Vazhi/Mortifacture/issues/37), [issue 54](https://github.com/Vazhi/Mortifacture/issues/54), the written workflow pinned above and PRs 72–78. It deliberately focuses on the recent hybrid working period rather than reconstructing every prior development session. Worker-reported native execution and export inspection are attributed to those reports; repository metadata and relevant comparisons were inspected by the Lead. This is not an audit of private model reasoning, local logs, financial expenditure, elapsed owner effort or every individual test. Recommendations for future projects are interpretations, not governing instructions.
