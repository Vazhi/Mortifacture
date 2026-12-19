# Mana arithmetic

[mana-flow.mjs](../../../../prototype/mana-flow.mjs) owns channelDelta, fundedThrough, physical and mana boundaries, micro-unit conversion and shortage search. Supported integer-ms intervals, safe integer per-member values/count, nonnegative canonical micro-units, cumulative per-member output floor and fuel ceiling, delayed output, funded prefix and partition/cohort split equivalence under valid identical quotes. Scheduled feed uses aggregate schedule semantics (current ritual count 1), not arbitrary multiplication. Shortage search is bounded by actual supported span; no constant-time claim. No live stock mutation; manaMicro is not an input validator.

[Live flow adapter](../../../../prototype/engine/04-inventory-and-mana-flow.mjs.part) owns immutable quotes, shadow versus actual fuel, reservations, shared drain, order and settlement. Validate affected paid/adverse behavior, partition/replay, representation, rounding, schedule and caller domain when these change.
