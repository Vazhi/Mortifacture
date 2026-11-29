# Mortifacture — implementation instructions

Read [GDD v0.5](docs/Mortifacture%20-%20Game%20Design%20Document%20v0.5.md), [development plan](docs/Development%20Plan.md), and [design review v0.5](docs/Design%20Review%20v0.5.md). Earlier GDD versions are historical only.

## Scope and accepted mechanics

- Prioritize entity lifecycle routing and qualitative succession over throughput and material logistics.
- Five functional node types, shared inventories, thermal and binding affinities and one runic hybrid. One starting artifact. No ash, separate bone/marrow, survey currency, expeditions, smiths, explicit store graph or fixed furnace maturation chain.
- Productive service only earns experience. Retirement is elective, exclusive, nonduplicative. One active inherited property; each capability must change what a successor can do.
- Manual discovery once before pathway automation; basic processing automated immediately. Permanent transparent knowledge, deterministic results, no RNG crafting.
- Animation is productive service and replaces the standalone reanimation node; no archival service. The immortal protagonist is always available for manual animation even with zero animated workers; use normal input costs and capacity. Automated animation requires a worker. Prevent free recursive replication and resource softlocks.
- Reincarnation consumes an old physical form, preserves selected history in one successor, yields no simultaneous retirement outputs, and must not duplicate properties. Limited self-succession is allowed subject to conservation.
- Three authored scenarios vary inherited starting capabilities, structural constraints and selected legacy objectives without making the common objective unreachable. No procedural randomization in the PoC.
- Civilization succession is future direction only: historical significance threshold, bounded operational complexity, player-directed foundations, no luck-gated objectives or prestige currency.
- No combat, offline catch-up, procedural generation, NG+, multiplayer or expanded research in PoC.

## Implementation discipline

- Resolve capability contracts and deterministic scheduling first; keep simulation separate from presentation.
- Define versioned fixtures, atomic reservations, unique IDs, next-cycle availability, save/load and explicit failure feedback.
- Values and proposed exact capability operations are provisional. Document decisions and evidence; do not silently add systems.
- Build headless reference runs before UI; compare fixed recipe vs lifecycle vs inheritance at matched costs.
- Report tests actually run and remaining blockers. Do not claim fun, originality, sustainability or market demand from technical tests.
- No framework or license commitment without documented need.

- The world is biologically dead at awakening; baseline recoverable raw resources never exhaust within the playable timescale. No free processed inputs. Civilization objectives, contextual system unlocks, life restoration and NG+ are long-term direction only. Do not implement a civilization-type checklist or new campaign systems in the PoC.
