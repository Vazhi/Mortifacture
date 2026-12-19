# Current prototype

`web/stable.html` is the accepted build; `web/development.html` is the current candidate. Only development has editable source. Edit `engine.mjs`, `web/ui.mjs` or the actual modules named in `web/build.mjs`.

- Build: `node prototype/web/build.mjs --write`
- Verify build and current native witnesses: `scripts/local-ci.sh smoke`
- Verify current browser interaction: `scripts/local-ci.sh browser`
- Both: `scripts/local-ci.sh full`

Run only relevant verification. No historical suites, migrations, legacy fallback or extra build outputs. Independent acceptance and spending controls remain unchanged.
