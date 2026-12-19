# Prototype and verification entrypoint

The [Apotheosis Constitution](../docs/context/design/constitution/foundations.md) governs the game design and the [Hybrid Development Cycle](../docs/context/shared/authority.md) governs development. Prior requirements and evidence are preserved in the [Historical Index](../docs/Historical%20Index.md) and [Evidence Register](../docs/Evidence%20Register.md).

## Current and historical candidates

- **Thermal liquidity (schema 69).** Open [the standalone HTML](web/mortifacture-D-R.13-industrial.html) and start a fresh run. Retained Thermal Transmutation increases active personal draw by 1 mana/s; the paid upgrade increment is unchanged. Paid Thermal refiners and chambers increase output before Conduction. The receiver runs on direct refinement feed. Channelers have steady and burst modes with distinct fuel needs.
- **N30-v2 Thermal growth (schema 68).** [Pinned engine](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/conversion-opening.mjs) · [pinned standalone](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/web/mortifacture-D-R.13-industrial.html). The staged n30-v2-tests.mjs witness and its saved checkpoints are specific to that original build, not schema 69. Keep the original source revision when reproducing them.
- **Scale-based inventory (schema 67).** [Pinned engine](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/conversion-opening.mjs) · [pinned standalone](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/web/mortifacture-D-R.13-industrial.html). Use these versions to replay schema 67 journals.
- **Integrated schema 66 (historical replay):** [immutable base](https://github.com/Vazhi/Mortifacture/commit/d1306403196f599257d7e887799449a9c8617633) · [engine](https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/conversion-opening.mjs) · [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/web/mortifacture-D-R.13-industrial.html). Schema 67 rejects schema 66 journals. Keep prior downloads and records for replay with their original version.
- **Historical developmental baseline (owner record analyzed):** [schema 52 / c9db442](https://github.com/Vazhi/Mortifacture/commit/c9db44294d4cf76dfd2851533504d84d8fbfa3c1) · [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/c9db44294d4cf76dfd2851533504d84d8fbfa3c1/prototype/web/mortifacture-D-R.13-industrial.html) · [owner playtest #42](https://github.com/Vazhi/Mortifacture/issues/42), branch `d2-13-thermal-conversion`, [draft PR #30](https://github.com/Vazhi/Mortifacture/pull/30). Engine `conversion-opening.mjs`; UI `web/conversion-ui.mjs`; standalone `web/mortifacture-D-R.13-industrial.html` (relative to prototype). Engine 117/117 groups in flattened-source V8, seven selected Foundry routes exact replay. Actual owner browser play/export and exact engine-side replay evidenced; broad browser/mobile and import verification remain open. Redesign pending; see Current Phase and Evidence Register.
- Historical schema 28 owner candidate [850cbbc](https://github.com/Vazhi/Mortifacture/commit/850cbbcae93a07c72379c597acbd2c5e5863dfd6) has scoped Chromium portrait evidence in [run 46628870304](https://github.com/Vazhi/Mortifacture/actions/runs/46628870304). This evidence applies to the pinned candidate.
- Main contains older workshop and Awakening candidates. Run `node prototype/web/serve.mjs` (Node 22) from repository root and use http://127.0.0.1:4173/ for the historical default; open the schema 69 HTML directly for the current industrial candidate. Historical workshop: /web/index.html.
- Save schemas are candidate-specific. Preserve earlier artifacts and records; never silently migrate incompatible exports. Formal AE12 and AE13 remain open.

### Owner handoff (uncoached)
Use the authenticated GitHub file view for the candidate under review and select Download raw file; open the downloaded HTML locally. Start a new civilization. No required architecture, tutorial checklist or completion target. Report unexpected behavior, unclear consequences, blocked actions, friction and motivation. At a natural stopping point use Session menu → Export record and share privately. Actual export behavior on the device remains a verification item; report failures and preserve the session.

## Reproduction
Historical legacy regression only (not a routine current gate):
```sh
node prototype/run-tests.mjs
```
On the latest active branch, see [Hybrid Development Cycle](../docs/context/shared/authority.md) and [Verification Policy](../docs/context/verification/policy/evidence.md). Focused schema 69 liquidity check (run only when authorized):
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

## Economic correction controls (development candidate)
These controls are optional responses to overinvestment, not steps required to progress. Continue ordinary production if the excess capacity is beneficial or its sunk cost is preferable to correction.

- **Workforce correction:** open Evolve, select the Release action. Choose one cohort or a role-wide selection, enter the exact quantity, and choose discard, reclaim, depower or repurpose. Role-wide selection starts with the least-invested eligible forms; a named cohort targets its exact member interval. Preview/confirm shows processing time, physical recovery, gross costs and exposed recovery anchors. Discard permanently removes forms without return; reclaim returns only a bounded portion of actual paid physical construction; zero recovery is possible. Neither refunds mana. Depower reduces power without removing the body or refunding empowerment. Repurpose requires target availability, legal stations and real payment; retains the body and power, resets role mastery and ordinarily resets lineage. An unpaid correction can be stopped; already interrupted production is not retroactively restored.
- **Mothball:** suspend an individual cohort or role using the existing management controls; resume when wanted. Suspension is reversible and does not reclaim resources or erase paid investment. Suspend All is a reversible override and is never required to complete a burn or other progression.
- **Installed capital:** use the Equipment management view or the relevant construction action to remove eligible paid expansions. Later prefix levels must be removed before earlier levels. Foundational discoveries stay. Station reduction can leave bodies dormant; restoring station capacity or converting/removing excess bodies is a separate choice. Local charge and directed stock are returned to general ownership where applicable; unpaid affected commitments can be interrupted.
- **Earned techniques:** developed retained Thermal refinement unlocks enhanced pooled body breakdown at additional mana/time; developed Binding assembly unlocks multi-body shared commissioning at reduced mana but longer time; developed Runic assembly permits compatible existing lineage retention at additional adaptation payment and time. Select Ordinary correction for the universal mechanism. The current quote, not the historical recipe, is authoritative. Techniques do not create new knowledge or duplicate mastery; retirement invalidates dependent techniques.
- **Export:** retain the exact candidate build and export its local record when reporting problems. Include what you attempted and observed. Replays are version-specific; do not overwrite a useful earlier export with a different schema. This is development documentation, not an instruction to follow a predetermined owner playtest route.
