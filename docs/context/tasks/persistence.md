# Persistence and replay

Start: [persistence contract](../architecture/contracts/persistence.md), [current pre-alpha authority](../shared/authority.md#h01--owner-directive-pre-alpha-compatibility-approved-2026-12-11). No historical suite or save migration.

Source: [configuration/schema](../../../prototype/engine/00-configuration.mjs.part), [state](../../../prototype/engine/05-state-and-transmutation.mjs.part), [commands/replay](../../../prototype/engine/18-simulation-and-command-replay.mjs.part); for storage/import/export follow [DOM and persistence](../../../prototype/web/ui/04-dom-keyboard-and-persistence.mjs.part) and [session export](../../../prototype/web/ui/16-session-export-and-events.mjs.part). Trace affected command semantics; consult [time contract](../architecture/contracts/time-numerics.md) when changing elapsed time or ordering.

Evidence: current replay/rejection in [development witness](../../../prototype/development-test.mjs), namespace/import checks in [browser witness](../../../prototype/web/development-browser.mjs), [native commands](../../../prototype/README.md). Preserve owner exports and distinct storage identity for changed replay semantics; do not read old playable builds to reconstruct them.
