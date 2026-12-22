# Current prototype

`web/stable.html` is the accepted build; `web/development.html` is the current candidate.

## Editable source

- `engine/`: configuration, productive economy, assembly, reserves, flow, transmutation, extraction, conduction, architecture, empowerment, workforce, settlement, scheduling and read models.
- `web/ui/`: art, action drafts, intent bindings, persistence, navigation, workforce, extraction, furnace, architecture, experiments, cards and event handling.
- The smaller existing `.mjs` files are ordinary shared modules.

The numbered `.mjs.part` files are contiguous source compartments in lexical order, not independent ESM modules. Edit the relevant compartment directly. The existing builder concatenates them locally into ignored `engine.mjs` and `web/ui.mjs` files for native execution; do not edit or commit those generated files. The two HTML builds remain the only tracked playable artifacts.

## Build and verify

Use Node 24 or later. For browser verification install the pinned dependency and Chromium:

```bash
npm install --prefix prototype/web --no-save --no-package-lock --no-audit --no-fund
npx --prefix prototype/web playwright install --with-deps chromium
```

- Build: `node prototype/web/build.mjs --write`
- Current build and native witnesses: `scripts/local-ci.sh smoke`
- Current browser interactions: `scripts/local-ci.sh browser`
- Both: `scripts/local-ci.sh full`

The builder assembles the native sources before checking or writing development HTML. Run it before invoking individual native tests directly. No historical suites or legacy fallback.

Stable and development have independent autosave namespaces. Development uses the current schema and a fresh save when replay semantics change; see the live checkpoint for the candidate's schema. After acceptance, `node prototype/web/build.mjs --promote` promotes the checked development build to the stable slot without changing its simulation or overwriting its save namespace.
