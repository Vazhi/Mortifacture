# Interface interaction and feedback

Start: [interface contract](../interface/design-contract.md). Read [GD-07 interaction](../design/detail/gd-07-interaction-and-strategic-management.md) only for broader strategic design decisions; [portrait reference](../../../design-reference/Mortifacture-portrait-UX-v3.html) only for affected visual design.

Locate the affected view in [UI compartments](../../../prototype/web/ui/) or focused view modules listed in the [builder](../../../prototype/web/build.mjs). For action semantics inspect [intent bindings](../../../prototype/web/ui/03-intent-bindings.mjs.part), [DOM/keyboard](../../../prototype/web/ui/04-dom-keyboard-and-persistence.mjs.part) and the actual [read model](../../../prototype/engine/19-read-models-and-api.mjs.part) or command caller. For persistent rates inspect [resource projection](../../../prototype/web/workshop-resource-view-g2d-r5-78.mjs); for changed mechanical rules follow the relevant [task route](../README.md). Do not reproduce engine formulas in UI.

Evidence: [current browser witness](../../../prototype/web/development-browser.mjs), [test selection](../verification/policy/test-selection.md), [native commands](../../../prototype/README.md). Extend affected real interactions and build parity; distinguish human experience from technical verification.
