# Prototype and verification entrypoint

The [Apotheosis Constitution](../docs/Apotheosis%20Constitution.md) governs the game design and the [Hybrid Development Cycle](../docs/Hybrid%20Development%20Cycle.md) governs development. Prior requirements and evidence are preserved in the [Historical Index](../docs/Historical%20Index.md) and [Evidence Register](../docs/Evidence%20Register.md).

## Active development entry (2026-12-11)

Recover live state from [#37 — canonical checkpoint and work queue](https://github.com/Vazhi/Mortifacture/issues/37) and [#54 — active implementation assignment](https://github.com/Vazhi/Mortifacture/issues/54), not from the default branch or old PR descriptions. [Canonical AGENTS](https://github.com/Vazhi/Mortifacture/blob/0a5f406910f0657f1fd138f8e95470de4048f474/AGENTS.md) and [Hybrid H0](https://github.com/Vazhi/Mortifacture/blob/0a5f406910f0657f1fd138f8e95470de4048f474/docs/Hybrid%20Development%20Cycle.md#h0--bounded-autonomy-owner-amendment-2026-12-10) at [policy revision 0a5f4069](https://github.com/Vazhi/Mortifacture/commit/0a5f406910f0657f1fd138f8e95470de4048f474) govern this work until superseded; [adoption](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7578571282) and [reconciliation](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7578664137) establish the pin even where local gameplay-branch copies predate it. Read the applicable governing design, architecture and verification documents there.

**Accepted technical/presentation checkpoint as of 2026-12-11:** schema 78 (`awakening-conversion-78`), G2B/C r2, [`d0c2e8fe`](https://github.com/Vazhi/Mortifacture/commit/d0c2e8fe57da921988b14d244c117555e84834a2) on draft [PR #81](https://github.com/Vazhi/Mortifacture/pull/81), [Lead disposition](https://github.com/Vazhi/Mortifacture/pull/81#issuecomment-7578330232). Mechanical base [`c9ce0485`](https://github.com/Vazhi/Mortifacture/commit/c9ce04853b3e9becaa1f63a47227b70452ab912d). This is not gameplay acceptance or a release. G2 remains open. [G2D release](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7578345174) covers attributed actual persistent productive rates and card grouping, preserving schema 78 mechanics. Forecast admission and progressive upgrades are separately approved, not implemented by r2 or authorized within G2D. Consult #37/#54 for any superseding pin.

| Responsibility | Entry relative to repository root (at accepted pin) |
|---|---|
| Playable standalone | [prototype/web/mortifacture-thermal-opening-polish-78-g2bc-r2.html](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/mortifacture-thermal-opening-polish-78-g2bc-r2.html) |
| Authoritative engine | [prototype/thermal-opening-polish-78-engine.mjs](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/thermal-opening-polish-78-engine.mjs) |
| UI shell | [prototype/web/thermal-opening-polish-78-g2bc-r2-ui.mjs](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/thermal-opening-polish-78-g2bc-r2-ui.mjs) |
| Deterministic assembly/dependency manifest | [prototype/web/build-thermal-opening-polish-78-g2bc-r2.mjs](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/build-thermal-opening-polish-78-g2bc-r2.mjs) |
| Focused r2 browser witness | [prototype/web/thermal-opening-g2bc-r2-78-browser.mjs](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/thermal-opening-g2bc-r2-78-browser.mjs) |
| Unchanged schema 78 mechanics | [prototype/thermal-opening-g2a-78-test.mjs](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/thermal-opening-g2a-78-test.mjs) |
| Retained r1 intent/browser evidence | [r1 intent](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/thermal-opening-g2bc-r1-78-intent-test.mjs) · [r1 browser](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/thermal-opening-g2bc-r1-78-browser.mjs) (r1 artifact, not r2 coverage) |

The builder is the actual ordered dependency manifest: engine imports shared scheduler, mana flow, law/state/development/workforce and versioned release/conduction/extraction/Empower/furnace modules; UI uses versioned portrait, compact actions, resource/workforce, Architecture, Conduction and Lich views plus r1 intent. It deliberately embeds the historical compact renderer privately for the unchanged extraction view. Do not delete earlier-named dependencies merely because they are historical in origin. Engine owns admission, claims, scheduling and settlement; shell owns drafts, navigation and command dispatch. Follow the [Module Registry](../docs/Module%20Registry.md) and exact dispatch; a comprehensive dependency extraction is A4, not this entry guide.

### Reproduce accepted r2 (local only)
From a clean checkout or separate worktree, use Node 24 (reported 24.23.0), Playwright 1.64.1 and its bundled Chromium (reported 156.0.8078.4). Do not switch away from an active writer's worktree. The following is a reproduction recipe, not a newly executed test:

```sh
git fetch origin milestone/thermal-opening-polish
git switch --detach d0c2e8fe57da921988b14d244c117555e84834a2
git rev-parse HEAD
node prototype/web/build-thermal-opening-polish-78-g2bc-r2.mjs --check &&
node prototype/web/thermal-opening-g2bc-r2-78-browser.mjs
````
Use `node prototype/web/build-thermal-opening-polish-78-g2bc-r2.mjs --write` to regenerate from matching sources when needed, then `--check`. The owner reported write/check and focused 390px Chromium PASS at source pin `14e7d2b5`; only the generated HTML was added to the accepted pin. [Native evidence](https://github.com/Vazhi/Mortifacture/pull/81#issuecomment-7578250852) · [UX review](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7578307733). External launch after the automated tests was not confirmed. Reuse [r1 consolidated native evidence](https://github.com/Vazhi/Mortifacture/pull/81#issuecomment-7555900215) at `d5d9aa5b` and [G2A mechanical native evidence](https://github.com/Vazhi/Mortifacture/pull/81#issuecomment-7549878306) at `c9ce0485` for unchanged contracts. If a future assignment affects them, run the appropriate focused test and matching builder/artifact at its exact candidate, rather than reporting inherited passes as new runs. Historical native evidence includes the G2A engine and browser tests at 320/390/430px and r1 intent and browser tests. No new runtime tests were executed for this documentation reconciliation.

### Verification reliability notice
The [full appraisal supplement](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7605737475) reports schema 69 smoke 11/20 passing, including eight failures with Conduction underprepared (336/1152 mana delivered); a shared fixture cause is unproven. It also reports import/setup failures for `prototype/thermal-gameplay-tests.mjs`, `prototype/thermal-pilot-tests.mjs`, and `prototype/web/thermal-allocation-policy-tests.mjs`. These are reported failures, not independently reproduced here. The existing `scripts/local-ci.sh` and `.github/workflows/conversion-opening.yml` invoke the unversioned conversion engine/builder/tests, not r2 (source inspected); they do not establish current schema 78 coverage. No hosted CI is authorized. The independent [A5 verification reliability audit](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7605767983) owns investigation and recommendations; no command or fixture was repaired here. The ZIP appraisal reports focused checks passed but no browser execution or reliable pacing measurement. Do not treat old smoke failures as current mechanical failures or assume obsolete commands pass.

## Historical candidates and replay (not current launch targets)

- **Historical Thermal liquidity (schema 69).** To reproduce that version, open [the standalone HTML](web/mortifacture-D-R.13-industrial.html) and start a fresh run. Retained Thermal Transmutation increases active personal draw by 1 mana/s; the paid upgrade increment is unchanged. Paid Thermal refiners and chambers increase output before Conduction. The receiver runs on direct refinement feed. Channelers have steady and burst modes with distinct fuel needs.
- **N30-v2 Thermal growth (schema 68).** [Pinned engine](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/conversion-opening.mjs) · [pinned standalone](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/web/mortifacture-D-R.13-industrial.html). The staged n30-v2-tests.mjs witness and its saved checkpoints are specific to that original build, not schema 69. Keep the original source revision when reproducing them.
- **Scale-based inventory (schema 67).** [Pinned engine](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/conversion-opening.mjs) · [pinned standalone](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/web/mortifacture-D-R.13-industrial.html). Use these versions to replay schema 67 journals.
- **Integrated schema 66 (historical replay):** [immutable base](https://github.com/Vazhi/Mortifacture/commit/d1306403196f599257d7e887799449a9c8617633) · [engine](https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/conversion-opening.mjs) · [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/web/mortifacture-D-R.13-industrial.html). Schema 67 rejects schema 66 journals. Keep prior downloads and records for replay with their original version.
- **Historical developmental baseline (owner record analyzed):** [schema 52 / c9db442](https://github.com/Vazhi/Mortifacture/commit/c9db44294d4cf76dfd2851533504d84d8fbfa3c1) · [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/c9db44294d4cf76dfd2851533504d84d8fbfa3c1/prototype/web/mortifacture-D-R.13-industrial.html) · [owner playtest #42](https://github.com/Vazhi/Mortifacture/issues/42), branch `d2-13-thermal-conversion`, [draft PR #30](https://github.com/Vazhi/Mortifacture/pull/30). Engine `conversion-opening.mjs`; UI `web/conversion-ui.mjs`; standalone `web/mortifacture-D-R.13-industrial.html` (relative to prototype). Engine 117/117 groups in flattened-source V8, seven selected Foundry routes exact replay. Actual owner browser play/export and exact engine-side replay evidenced; broad browser/mobile and import verification remain open. Redesign pending; see Current Phase and Evidence Register.
- Historical schema 28 owner candidate [850cbbc](https://github.com/Vazhi/Mortifacture/commit/850cbbcae93a07c72379c597acbd2c5e5863dfd6) has scoped Chromium portrait evidence in [run 46628870304](https://github.com/Vazhi/Mortifacture/actions/runs/46628870304). This evidence applies to the pinned candidate.
- Main contains older workshop and Awakening candidates. Run `node prototype/web/serve.mjs` (Node 22) from repository root and use http://127.0.0.1:4173/ for the historical default; open the schema 69 HTML only for that historical industrial candidate. Historical workshop: /web/index.html.
- Save schemas are candidate-specific. Preserve earlier artifacts and records; never silently migrate incompatible exports. Formal AE12 and AE13 remain open.

### Owner handoff (uncoached)
Use the authenticated GitHub file view for the candidate under review and select Download raw file; open the downloaded HTML locally. Start a new civilization. No required architecture, tutorial checklist or completion target. Report unexpected behavior, unclear consequences, blocked actions, friction and motivation. At a natural stopping point use Session menu → Export record and share privately. Actual export behavior on the device remains a verification item; report failures and preserve the session.

## Historical reproduction (not a current gate)
Preserve the exact source/artifact and original schema for every historical journal, including earlier schema 78 presentations when reproducing UI behavior. Commands below are historical examples, not a passing current suite. See the reliability notice above before use.

Historical legacy regression only (not a routine current gate):
```sh
node prototype/run-tests.mjs
```
For historical verification policy context, see [Hybrid Development Cycle](../docs/Hybrid%20Development%20Cycle.md) and [Verification Policy](../docs/Verification%20Policy.md). Historical schema 69 liquidity check (not re-executed here):
```sh
node prototype/thermal-liquidity-tests.mjs
node prototype/web/build-conversion-opening.mjs --check
```
Other existing scoped checks (not all rerun for schema 69; use the relevant dispatch):
```sh
node prototype/web/build-conversion-opening.mjs --check
node prototype/containment-opening-tests.mjs
MORTIFACTURE_TEST_TIER=smoke node prototype/conversion-opening-tests.mjs
node prototype/thermal-pilot-tests.mjs
node prototype/thermal-gameplay-tests.mjs
```
Omit the tier for the full native suite. For one browser configuration, set the same smoke tier when running the current browser entrypoint; use full only at integration/release. The older `unmanaged-progression`, `release-valve-matched` and `release-valve-techniques` diagnostics depend on the containment economy. Use the pinned schema 66 checkout when reproducing those comparisons. Schema 67 verification here covers the inventory law and affected playable routes.
Use the relevant native scoped suite for changed modules, not all historical benchmark outputs as current acceptance. Browser prerequisites:
```sh
npm install --prefix prototype/web
npx --prefix prototype/web playwright install --with-deps chromium firefox
```
Build/run the matching versioned browser suite for the actual candidate; historical commands and exact CI links are retained in the evidence register/index. Native tests, browser evidence and actual device/human experience are separate. Record pinned commits, commands, costs, outcomes, replay, known limitations and AE gate mappings. No manual/debug forced outcomes in player interface.

## Historical economic correction controls (schema 69-era guide; verify current behavior before applying)
These controls are optional responses to overinvestment, not steps required to progress. Continue ordinary production if the excess capacity is beneficial or its sunk cost is preferable to correction.

- **Workforce correction:** open Evolve, select the Release action. Choose one cohort or a role-wide selection, enter the exact quantity, and choose discard, reclaim, depower or repurpose. Role-wide selection starts with the least-invested eligible forms; a named cohort targets its exact member interval. Preview/confirm shows processing time, physical recovery, gross costs and exposed recovery anchors. Discard permanently removes forms without return; reclaim returns only a bounded portion of actual paid physical construction; zero recovery is possible. Neither refunds mana. Depower reduces power without removing the body or refunding empowerment. Repurpose requires target availability, legal stations and real payment; retains the body and power, resets role mastery and ordinarily resets lineage. An unpaid correction can be stopped; already interrupted production is not retroactively restored.
- **Mothball:** suspend an individual cohort or role using the existing management controls; resume when wanted. Suspension is reversible and does not reclaim resources or erase paid investment. Suspend All is a reversible override and is never required to complete a burn or other progression.
- **Installed capital:** use the Equipment management view or the relevant construction action to remove eligible paid expansions. Later prefix levels must be removed before earlier levels. Foundational discoveries stay. Station reduction can leave bodies dormant; restoring station capacity or converting/removing excess bodies is a separate choice. Local charge and directed stock are returned to general ownership where applicable; unpaid affected commitments can be interrupted.
- **Earned techniques:** developed retained Thermal refinement unlocks enhanced pooled body breakdown at additional mana/time; developed Binding assembly unlocks multi-body shared commissioning at reduced mana but longer time; developed Runic assembly permits compatible existing lineage retention at additional adaptation payment and time. Select Ordinary correction for the universal mechanism. The current quote, not the historical recipe, is authoritative. Techniques do not create new knowledge or duplicate mastery; retirement invalidates dependent techniques.
- **Export:** retain the exact candidate build and export its local record when reporting problems. Include what you attempted and observed. Replays are version-specific; do not overwrite a useful earlier export with a different schema. This is development documentation, not an instruction to follow a predetermined owner playtest route.
