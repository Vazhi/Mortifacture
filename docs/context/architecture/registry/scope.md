# Active source map

The only editable engine/UI are the current source compartments. Numbered `.mjs.part` files are contiguous lexical units, not independent ESM modules. Native assembly preserves their order; imports live in the engine configuration and UI imports compartments. The [builder](../../../../prototype/web/build.mjs) embeds the actual dependency manifest.

| Responsibility | Engine compartment |
|---|---|
| Rules, schema, productive investments | [configuration](../../../../prototype/engine/00-configuration.mjs.part), [productive economy](../../../../prototype/engine/01-productive-economy.mjs.part), [state](../../../../prototype/engine/05-state-and-transmutation.mjs.part) |
| Assembly, demand, stock, flow | [assembly](../../../../prototype/engine/02-assembly-and-demand.mjs.part), [reserves](../../../../prototype/engine/03-reserves-and-relays.mjs.part), [inventory/flow](../../../../prototype/engine/04-inventory-and-mana-flow.mjs.part) |
| Thermal trials, pressure, workforce | [extraction](../../../../prototype/engine/06-trial-admission-and-extraction.mjs.part), [conduction](../../../../prototype/engine/07-conduction-and-trials.mjs.part), [architecture](../../../../prototype/engine/08-architecture-and-pressure.mjs.part), [Empower](../../../../prototype/engine/09-empowerment.mjs.part) |
| Capital, identity and corrections | [lifecycle](../../../../prototype/engine/10-cohort-lifecycle-and-capital.mjs.part), [corrections](../../../../prototype/engine/11-workforce-correction.mjs.part), [Titans/runes](../../../../prototype/engine/12-titans-runes-and-settlement.mjs.part) |
| Admission, settlement and time | [orders](../../../../prototype/engine/13-progression-and-station-orders.mjs.part), [quotes](../../../../prototype/engine/14-worker-operation-and-job-quotes.mjs.part), [completion](../../../../prototype/engine/15-job-completion-and-admission.mjs.part), [scheduler](../../../../prototype/engine/16-scheduler-and-dispatch.mjs.part) |
| Evidence, commands and read API | [evidence](../../../../prototype/engine/17-capability-and-industrial-evidence.mjs.part), [replay](../../../../prototype/engine/18-simulation-and-command-replay.mjs.part), [read models](../../../../prototype/engine/19-read-models-and-api.mjs.part) |

UI: [named compartments](../../../../prototype/web/ui/) cover action/intent, persistence, workforce, extraction, furnace, architecture, navigation, render, and events. Shared focused modules are directly listed in the builder. Native witnesses: development-test, furnace-test, current paid fixture and development-browser in the prototype. No obsolete engine, legacy fixture or historical verifier is an active dependency.
