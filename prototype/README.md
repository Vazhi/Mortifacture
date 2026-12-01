# Prototype and verification entrypoint

The [governing Game Design](../docs/Game%20Design.md), [Technical Contract](../docs/Technical%20Contract.md), [Current Phase](../docs/Current%20Phase.md) and [Work Packages](../docs/Work%20Packages.md) define current requirements. The [Evidence Register](../docs/Evidence%20Register.md) lists actual results. The original detailed prototype report is retained at the immutable link in the [Historical Index](../docs/Historical%20Index.md); it is historical evidence, not a current mechanic specification.

## Current and historical candidates
- Main contains older workshop and Awakening candidates, including D2-12 and D2-13 scheduler files. Run `node prototype/web/serve.mjs` (Node 22) from repository root and use http://127.0.0.1:4173/ for the historical default, or open a versioned standalone HTML in prototype/web. The historical workshop is at /web/index.html.
- The latest isolated native candidate is on d2-13-thermal-conversion, [draft PR #30](https://github.com/Vazhi/Mortifacture/pull/30): prototype/conversion-opening.mjs, schema awakening-conversion-7 at the audited baseline. It has no integrated browser artifact yet. Do not claim earlier HTML implements its rules or silently migrate old saves.
- The current phase will select/integrate the authoritative native candidate, publish a pinned standalone playable and updated guide, then conduct human acceptance.

## Reproduction
Legacy regression (run from repository root):
```sh
node prototype/run-tests.mjs
```
On the latest active branch:
```sh
node prototype/conversion-opening-tests.mjs
node prototype/binding-relay-benchmark.mjs
```
Use the relevant native scoped suite for changed modules, not all historical benchmark outputs as current acceptance. Browser prerequisites:
```sh
npm install --prefix prototype/web
npx --prefix prototype/web playwright install --with-deps chromium firefox
```
Build/run the matching versioned browser suite for the actual candidate; historical commands and exact CI links are retained in the evidence register/index. Native tests, browser evidence and actual device/human experience are separate. Record pinned commits, commands, costs, outcomes, replay, known limitations and AE gate mappings. No manual/debug forced outcomes in player interface.
