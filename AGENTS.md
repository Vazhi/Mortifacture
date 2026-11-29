# Mortifacture — implementation instructions

Read [the canonical GDD](docs/Mortifacture%20-%20Game%20Design%20Document%20v0.2.md), [development plan](docs/Development%20Plan.md), and [design review](docs/Design%20Review.md) before changing behavior.

## Accepted design constraints

- Lifecycle engineering is the core gameplay; generational improvement is its reward.
- Productive service, not age or time idle, determines qualitative property eligibility.
- Two base affinities and one hybrid only. One active inherited property per constructed asset. Consumed entities and imprints cannot be duplicated.
- Manual discovery before pathway automation; basic logistics available immediately. No repeated manual demonstrations or unrelated unlock costs.
- Deterministic, guided artifact discovery; exact recipes visible after discovery; permanent knowledge.
- Historical persistence is not perpetual operational simulation. Civilization succession is deferred.
- No combat, prestige, offline catch-up, multiplayer, procedural worlds, extra affinities or expanded research trees in this prototype.

## Implementation discipline

- Keep simulation independent of rendering. Treat the graph as functional, with typed connections, atomic transactions, explicit storage capacities and next-cycle delivery.
- Preserve deterministic scheduling, unique IDs and capacity reservations across save/load. Never silently discard resources.
- Start with an executable headless reference scenario and deterministic tests before UI. Keep tuning values separate from mechanics.
- The GDD's numerical values are provisional. Record changes and their evidence; do not silently redefine accepted mechanics.
- Resolve ambiguities identified in the review explicitly, document the chosen rule and add a regression test.
- Do not claim tests pass without running them. Report remaining blockers and untested behavior.
- No network dependency, external analytics, asset purchases, new licenses or major framework commitments without a documented need.
