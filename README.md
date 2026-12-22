# Mortifacture

*Nothing has a final form.* A persistent-world necromantic lifecycle automation game.

- [Stable build](prototype/web/stable.html) — latest accepted candidate.
- [Development build](prototype/web/development.html) — current work.
- [Build and test](prototype/README.md) · [Task context](docs/context/README.md) · [Current checkpoint #37](https://github.com/Vazhi/Mortifacture/issues/37) · [Gameplay scope #54](https://github.com/Vazhi/Mortifacture/issues/54)

Open either HTML directly. Development uses fresh current-schema saves. Edit the relevant source compartment, build locally, and use native verification. Only stable and development are playable artifacts.

## Independent review

Mortifacture is a pre-alpha project. The active objective is an enjoyable pure Thermal vertical slice before expansion into Binding and Runic. Stable is the last accepted build; development is the current technical candidate, not a release or a claim of human acceptance.

- **Scope and evidence:** [live checkpoint #37](https://github.com/Vazhi/Mortifacture/issues/37), [outstanding Thermal work #54](https://github.com/Vazhi/Mortifacture/issues/54), [design constitution](docs/context/design/README.md), [review criteria](docs/context/review/README.md).
- **Reproduce:** use a clean checkout of the exact candidate, Node 24 or later, pinned Playwright and Chromium as described in [verification](docs/context/verification/README.md); run `bash scripts/local-ci.sh full "$(git rev-parse HEAD)"`. Record the actual commit, results and limitations.
- **Review questions:** Are paid economic effects, resource/identity integrity and deterministic replay structurally enforced? Are the available player decisions meaningful and understandable? Are source boundaries, task routes and verification sufficient for independent reproduction? Does the development workflow avoid avoidable retrieval and rework?
- **Known limits:** current forecast admission, finite versus persistent rate attribution and second-stage investment work remain open in #54; human acceptance of development is pending. Automated checks cannot establish enjoyment. Older PR stacks are not authoritative candidates; use main and the live checkpoint.

No historical schema migration or archived runnable implementation is required at this pre-alpha stage. Licensing and release/distribution decisions remain with the owner.
