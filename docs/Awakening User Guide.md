# Awakening — Android playtest handoff

The default game is the phylactery opening. The prior workshop is retained as a separate experiment laboratory.

## Play

Download the standalone Awakening HTML artifact from the Interface acceptance workflow, extract if necessary, and open it in an Android browser supporting local HTML scripts. No assets, server or internet access are required once loaded. If the file manager opens a static preview or the browser refuses local scripts, run the LAN server instead:

```sh
git pull
HOST=0.0.0.0 node prototype/web/serve.mjs
```

Open the printed private Wi-Fi address on your phone while connected to the same trusted network. Stop the server after play; do not forward the port publicly. For desktop, omit HOST and open http://127.0.0.1:4173/. The experimental laboratory is at /web/index.html, with its separate scenario controls, comparison variants and earlier timing controls. The default game has none of those controls.

Keep the phone upright. The game starts immediately from the phylactery on a fresh launch, or restores a valid local save if available. One cycle is provisionally 10 seconds. A selected action is committed to the next cycle; no manual step, pause or speed selection. Other visible-game cycles continue without player input. Hidden/closed game time is not credited. Browser suspension is not a player clock-control mechanic.

Use the session menu to download a save or playtest record, import a save file, or begin again. The menu does not suspend time. Local automatic saving is attempted when browser storage permits; explicitly download a save before relying on it. Pending unsent work is not part of a completed-cycle export. Import confirms replacement and discards pending work, and does not replay wall time. The playtest record includes the starting and final saves, actual per-cycle intents, results, inventories, events and wall time, with no external telemetry.

## Player observation

Play without a walkthrough. Stop when you encounter a blocker, when you no longer want to continue, or at an interesting decision. Export a playtest record before replacing a session; optionally send a screenshot and describe what you expected to happen. The intent of the first test is to discover where the progression stops making sense, not to prove it enjoyable. Exact pacing, opening recipe prices, passive established source rates, body durability and the advanced reliability model are provisional.

## Development

```sh
node prototype/run-tests.mjs
node prototype/web/build-awakening.mjs
npm install --prefix prototype/web
npx --prefix prototype/web playwright install --with-deps chromium firefox
node prototype/web/awakening-tests.mjs
```

Standalone output: `prototype/web/test-output/mortifacture-awakening.html`. Existing desktop and portrait laboratory regression commands remain documented in [Workshop User Guide](Workshop%20User%20Guide.md). See [Awakening Definition of Done](Awakening%20Definition%20of%20Done.md).
