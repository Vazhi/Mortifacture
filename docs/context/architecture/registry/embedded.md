# Economic and settlement responsibilities

| Responsibility | Current source | Contract |
|---|---|---|
| Resource ledger | [reserves](../../../../prototype/engine/03-reserves-and-relays.mjs.part), [inventory/flow](../../../../prototype/engine/04-inventory-and-mana-flow.mjs.part) | Validate owned stock, keys, gross nonnegative representable inputs/outputs and counters before writes; exact fractional carry; no net-only payment. |
| Admission/settlement | [quotes](../../../../prototype/engine/14-worker-operation-and-job-quotes.mjs.part), [completion](../../../../prototype/engine/15-job-completion-and-admission.mjs.part) | Lawful admission, frozen quote, scheduling/cancellation, physical funding and effects. Public copy boundaries avoid publishing failed mutations; not universal internal rollback. Forecasts are not payments. |
| Inventory ownership | [reserves](../../../../prototype/engine/03-reserves-and-relays.mjs.part) | Owned, local allocated, protected and actor-available resources are distinct. Local transfers are not duplicate production. Physical station/chamber/relay and numeric limits remain. |
| Capital entitlement | [lifecycle](../../../../prototype/engine/10-cohort-lifecycle-and-capital.mjs.part), [corrections](../../../../prototype/engine/11-workforce-correction.mjs.part) | Immutable member identity and attributable paid physical principal; exclude fuel/runes where law specifies. No duplicate recovery or free birth. Repricing that changes receipt reconstruction requires a new schema or explicit revised entitlement semantics. |
| Command replay | [replay](../../../../prototype/engine/18-simulation-and-command-replay.mjs.part) | Ordered journal/time, schema and cap validation; identical valid inputs under identical law reproduce state/events/receipts. Inspection is not a command. |

Prefer one authoritative economic law per operation and narrow interfaces. Verify the affected paid/adverse paths and genuine invariants, not a historical route.
