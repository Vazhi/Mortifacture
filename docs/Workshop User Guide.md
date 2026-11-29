# Mortifacture workshop — Phase C user guide

Nothing has a final form.

## Launch locally

From a checkout of the repository, with Node.js 22 installed:

```sh
node prototype/web/serve.mjs
```

Open http://127.0.0.1:4173/ in a desktop browser. Set the `PORT` environment variable if needed. The game runs locally; it does not need an account, server-side simulation, internet access, or additional game dependencies. The browser test dependency is separate. Stop the server with Ctrl+C.

## Android portrait playtest

On a trusted private Wi-Fi network, run from the repository on a computer:

```sh
git pull
HOST=0.0.0.0 node prototype/web/serve.mjs
```

The server prints the local IPv4 addresses. Open the Wi-Fi address in Chrome or Samsung Internet on the Android phone connected to the same network. The default remains localhost-only; the explicit HOST opt-in serves only the application runtime files to the local network. Do not forward the port to the internet. Stop the server when finished.

Alternatively build a standalone HTML file with `node prototype/web/build-offline.mjs` and transfer `prototype/web/test-output/mortifacture-android.html` to the phone. The Interface acceptance workflow also produces an android-playtest ZIP containing this file. Extract it and open the HTML in a browser that permits local HTML scripts. Some Android file managers use a preview viewer or content URI that does not execute scripts; if that happens, use the local-network method. No internet-dependent assets or modules are required in the offline build.

Use portrait orientation. The narrow layout provides worker cards, bottom section navigation, a compact sticky clock, collapsible setup and touch-sized controls. Save exports are JSON; use the file picker to import a downloaded save from the initial setup or Save section. Export the experiment log separately before restarting or importing. Browser-emulated touch is not proof of actual Android operation; owner feedback is part of D1.

## Start a workshop

Normal C is the five-node inherited-capability workshop. Select Expansion, Conservation or Continuity and the baseline or constrained fixture. Deterministic mode is the default reference experience. Seeded mode uses the chosen weights (total 100); architecture-linked mode derives support from current eligible capacity. Both use the chosen seed. Continuity lets you choose an initial lineage; choosing the blank lineage may require converting that lineage to a runic form before automatic qualified succession becomes useful.

The workshop opens paused. A new foundation or restart replaces the existing workshop only after confirmation; export it first if you want to keep it. Refoundation after collapse is a separate in-world action that pays normal inputs and retains learned knowledge. No offline catch-up.

## Read the workshop

The top inventory counters are shared remains, structural material, mana and three imprint types. Source income is staged per indicated cadence and cannot be spent until the following cycle. Each physical form has its own ID, lineage, predecessor, property, integrity, stress and actual thermal/binding histories. An eligible imprint is not necessarily an inherited property. A starting specialist can use its property even though its retirement or forging path has not been demonstrated.

Select a form in the table or a functional node to set the operation desk. The graph shows requested policy operations by node; actual cycle events and resource flows are reported separately. Requests may be refused by the guarded controller. The table is a state projection, not a second set of simulation rules.

## Experiment and automate

- Select the operation and appropriate operator/target/property/replacement. Preview reports current admission, actual paid inputs, staged outputs and modeled probability where applicable. A preview is read-only, not a guaranteed future result.
- Queue requests in the order you want to execute them, remove unwanted entries, then execute the batch. One batch is one cycle; manually supplied commands replace that cycle's policy requests. Do not expect the next cycle's staged output to fund another action in the same batch.
- Investigate an artifact pathway to learn requirements. A successful retirement or forge demonstration establishes mastery once. Valid unsuccessful stochastic attempts still consume their specified inputs and consequences. An unmastered runic renewal must be authorized as a transition instead.
- To automate, choose a named scenario policy or custom guarded routes. Assign a form's service role through the operation desk; then enable custom routes to execute those assignments. Custom lifecycle options select a desired imprint, cultivation, retirement, forging, renewal, reclamation, target workforce and thresholds. Unmastered advanced paths cannot auto-discover. A new form has its actual role, which may be idle; compatible replacement/renewal can carry roles. You may need to configure additional routes as the workforce changes. Named policies supply adaptive request generation without assigning every form a role. Stopping a policy stops its requests, not the mandatory basic recovery controller.
- Step advances one autonomous cycle, or resolves one active committed transition cycle. Run executes the same action at the selected speed until paused or ordinary execution is unavailable. Speed changes wall-clock delivery only; no extra tick reward. Pause and hidden/page-leave transitions cancel the scheduled timer. A queued manual batch must be explicitly executed or cleared before running.

Examples of meaningful alternatives: cultivate a thermal donor by successful mana gathering; cultivate binding through actual animation; cultivate a hybrid by both services on the same form. Retirement consumes the donor and may produce one imprint. Runic renewal instead keeps a lineage and selected service history. Neither is universally optimal. Conservative animation trades extra mana for dependable reproduction. Select the paths relevant to the objective rather than trying to unlock all of them first.

## Developmental risk and recovery

Select reincarnation, runic operator, target, desired successor property and retained histories. Preview lists the participants, actual cost, probability and independent recovery certificate if present. A protected authorization keeps the mandatory invariant. Deliberate exposure has a separate confirmation because loss of the last recovery route becomes possible. Committed forms cannot simultaneously perform ordinary work. Optional background work must be uncommitted and dependable.

Protected means a dependable certificate exists; exposed means a current explicitly authorized transition may compromise recovery; uncertified means forms remain but no dependable certificate was found; collapsed means no workers remain. Uncertified is not a proof of impossibility. A listed conditional recovery can be explicitly attempted with actual inputs and risk, or the lich can recover using normal animation costs. When collapsed, use Found after collapse repeatedly as necessary for real source income to arrive. There is no instant free grant. Abort releases surviving commitment without refunding costs or reversing deterioration.

## Persistence

Export the current save to the text field or download it. To resume from a fresh launch, use Load an existing workshop and paste the saved JSON. Import checks the supported schema and accounting before replacing the live session; invalid imports do not replace it. A valid import pauses the clock and discards unsent UI commands only after confirmation. Session schema 2 stores the actual simulation, including objective, policy, mastery, RNG and active transition. Experimental A/B/C saves are replayable journals rather than mutable state snapshots. A local experiment log begins with the current imported/founded starting save and includes subsequent actions, events, flows, intervention counts, objective evidence and time measurements. Export logs before replacing a session. There is no background telemetry.

## Comparative modes (Phase D preparation)

Select Experiment A, B or C and the same scenario, seed and target imprint. These are deterministic matched blank-start experiments, not the authored normal C campaign fixtures. The common task is one successful forge using the chosen imprint. A crafts the imprint from fixed material/mana inputs; B/C require actual donor service and retirement. Only C's successor gains the corresponding specialized function. All can configure the repeat policy after successful manual demonstrations, with actual work, costs, guard decisions and action logs. The interface exposes only valid operations for each mode; A/B do not receive fake specialist functionality.

To conduct a human comparison, choose the same scenario, seed and target for all three sessions, export each log, and record participant observations separately. Do not prescribe a single optimal solution or interpret completion rates as enjoyment. A fresh start is paused; 10 seconds/cycle is provisional, and faster modes are available. Use the same normal speed or record speed adjustments. Do not claim 10–20 minute human pacing or relative preference from automated test scripts.

## Developer verification

```sh
node prototype/run-tests.mjs
npm install --prefix prototype/web
npx --prefix prototype/web playwright install --with-deps chromium firefox
npm --prefix prototype/web test
```

The browser runner launches the local server automatically on 4173; stop another instance first. Browser test evidence is saved under `prototype/web/test-output/` and uploaded by the Interface acceptance CI workflow. Use the exact browser versions in the recorded results. The default browser installation is pinned to Playwright 1.56.1; Ubuntu 26.04 was not supported by that release, so CI uses Ubuntu 24.04. Actual manual smoke/playtest evidence remains separate from scripted browser tests.
