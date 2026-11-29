# Mortifacture

*Nothing has a final form.*

Mortifacture is a necromantic lifecycle-engineering game: design production networks in which productive service changes the properties of workers and machines, and retire them to manufacture their successors.

## Status

Design-refined proof of concept. No playable implementation yet. The working title has preliminary screening only; formal trademark clearance is pending.

## Project documentation

- [Game Design Document v0.2](docs/Mortifacture%20-%20Game%20Design%20Document%20v0.2.md) — canonical Obsidian-compatible specification.
- [Development plan](docs/Development%20Plan.md) — phased execution and acceptance gates.
- [Design review](docs/Design%20Review.md) — preimplementation findings and unresolved specification details.
- [AGENTS.md](AGENTS.md) — project constraints for implementation agents.

## Prototype

Desktop browser, node-based incremental gameplay. Two base affinities (thermal and archival), one hybrid (runic), one artifact, two furnace generations, and demonstrated-mastery lifecycle policies.

Discover → experiment → transform → automate.

The prototype succeeds when the player reconstructs the runic furnace from a retired predecessor and demonstrates repeatable automated worker succession. Numerical balance remains provisional.

## Long-term direction

The world does not reset. Civilization does. Each civilization becomes a historical layer; knowledge and history persist while active infrastructure is bounded by selective inheritance. Civilization succession and NG+ are not prototype features.

## Development

Start with the deterministic simulation engine and its tests, not the graph editor or additional content. The GDD suggests TypeScript but does not mandate a framework. There are no build or run commands yet.

No license has been selected.
