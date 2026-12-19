# Mortifacture

*Nothing has a final form.* A persistent-world necromantic lifecycle automation incremental game.

## Two builds

- [Stable](prototype/web/stable.html) — latest technically accepted presentation candidate.
- [Development](prototype/web/development.html) — current work, not yet accepted.

Open either HTML directly. Use a fresh save when required. No legacy compatibility, old builds, or historical source copies in the active prototype.

## Develop

Edit the relevant source compartment in `prototype/engine/` or `prototype/web/ui/`, or the existing focused module. Rebuild development with `node prototype/web/build.mjs --write`. Verify with `scripts/local-ci.sh smoke|browser|full` (Node 24; browser checks need the pinned Playwright and Chromium). Promote the development artifact to stable only after the existing acceptance gate. Git records revisions; no additional version folders.

[Agent entry](AGENTS.md) · [Current checkpoint #37](https://github.com/Vazhi/Mortifacture/issues/37) · [Current scope #54](https://github.com/Vazhi/Mortifacture/issues/54)
