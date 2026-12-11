# Mortifacture

*Nothing has a final form.*

A persistent-world lifecycle automation roguelite. Awaken as a lich, construct productive undead systems, discover the principles of life, and reconstruct a world that future civilizations inherit. Technology, productive history, environment and life develop through consequential decisions. The world persists through civilizational change.

## Current development

Recover live state from [#37 — canonical checkpoint and work queue](https://github.com/Vazhi/Mortifacture/issues/37) and [#54 — active implementation assignment](https://github.com/Vazhi/Mortifacture/issues/54), not from the default branch or old PR descriptions. [Canonical AGENTS](https://github.com/Vazhi/Mortifacture/blob/0a5f406910f0657f1fd138f8e95470de4048f474/AGENTS.md) and [Hybrid H0](https://github.com/Vazhi/Mortifacture/blob/0a5f406910f0657f1fd138f8e95470de4048f474/docs/Hybrid%20Development%20Cycle.md#h0--bounded-autonomy-owner-amendment-2026-12-10) at [policy revision 0a5f4069](https://github.com/Vazhi/Mortifacture/commit/0a5f406910f0657f1fd138f8e95470de4048f474) govern this work until superseded; [adoption](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7578571282) and [reconciliation](https://github.com/Vazhi/Mortifacture/issues/37#issuecomment-7578664137) establish the pin even where local gameplay-branch copies predate it. Read the applicable governing design, architecture and verification documents there.

**Accepted technical/presentation checkpoint as of 2026-12-11:** schema 78 (`awakening-conversion-78`), G2B/C r2, [`d0c2e8fe`](https://github.com/Vazhi/Mortifacture/commit/d0c2e8fe57da921988b14d244c117555e84834a2) on draft [PR #81](https://github.com/Vazhi/Mortifacture/pull/81), [Lead disposition](https://github.com/Vazhi/Mortifacture/pull/81#issuecomment-7578330232). Mechanical base [`c9ce0485`](https://github.com/Vazhi/Mortifacture/commit/c9ce04853b3e9becaa1f63a47227b70452ab912d). This is not gameplay acceptance or a release. G2 remains open. [G2D release](https://github.com/Vazhi/Mortifacture/issues/54#issuecomment-7578345174) covers attributed actual persistent productive rates and card grouping, preserving schema 78 mechanics. Forecast admission and progressive upgrades are separately approved, not implemented by r2 or authorized within G2D. Consult #37/#54 for any superseding pin.

Open the [pinned standalone HTML](https://github.com/Vazhi/Mortifacture/blob/d0c2e8fe57da921988b14d244c117555e84834a2/prototype/web/mortifacture-thermal-opening-polish-78-g2bc-r2.html) using authenticated GitHub's Download raw file and start a fresh compatible run. See the [prototype guide](prototype/README.md) for engine, UI, assembly and verification entry points and [Evidence Register](docs/Evidence%20Register.md) for actual owner feedback and technical evidence. Pure Thermal gameplay remains the focus; broader families and world/Harvest systems are not accepted or complete.

## Historical development (not current launch instructions)

**D-R.13 — Integrated Architectural Economy and Developmental Progression.** Historical playtest: [schema 52 / c9db442](https://github.com/Vazhi/Mortifacture/commit/c9db44294d4cf76dfd2851533504d84d8fbfa3c1) · [standalone HTML](https://github.com/Vazhi/Mortifacture/blob/c9db44294d4cf76dfd2851533504d84d8fbfa3c1/prototype/web/mortifacture-D-R.13-industrial.html) · [owner playtest #42](https://github.com/Vazhi/Mortifacture/issues/42), on [draft PR #30](https://github.com/Vazhi/Mortifacture/pull/30). The industrial trajectory includes paid Founding, three architectural families, continuous mana, Foundry cohorts, runes, Titans, differentiated production and paid logistics. This is not an accepted release or complete campaign.

The historical [Thermal liquidity candidate](prototype/web/mortifacture-D-R.13-industrial.html) is schema 69, not the active standalone. Retained Thermal Transmutation adds 1 mana/s to active personal mana drawing; pre-Transmutation draw and paid upgrade increments are unchanged. Paid chambers, refiner formation and empowerment grow refinement before direct receiver commissioning. Earlier journals use their original builds. [Schema 68 engine](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/conversion-opening.mjs) · [schema 68 standalone](https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/web/mortifacture-D-R.13-industrial.html) · [Schema 67 engine](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/conversion-opening.mjs) · [schema 67 standalone](https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/web/mortifacture-D-R.13-industrial.html) · [schema 66 standalone](https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/web/mortifacture-D-R.13-industrial.html).

The schema 52 owner developmental playtest reached Foundry and exported a record on 2026-12-02; it is not accepted gameplay. Download the pinned raw HTML using authenticated GitHub and open it in a browser. Start a new civilization; earlier saves are incompatible. Play naturally and export a record from the session menu. The engine passed 117/117 regression groups in flattened-source V8; owner export and exact engine replay are evidenced; broad browser/device and import verification remain open. See the prototype guide and evidence register.

Historical priorities included enjoyable pure Thermal progression, substantial earned numerical growth, cascading investment and intuitive economic/progression feedback. See [development tracker #37](https://github.com/Vazhi/Mortifacture/issues/37) and [Thermal milestone #54](https://github.com/Vazhi/Mortifacture/issues/54). The schema 68 baseline was provisionally integrated; schema 69 adds the targeted liquidity correction. Mechanical evidence and owner playtest feedback do not constitute gameplay acceptance. Ancient technology, world reconstruction, Genesis and civilization mastery prestige remain deferred.

## Governing documentation
| Document | Purpose |
|---|---|
| [Apotheosis Constitution](docs/Apotheosis%20Constitution.md) | Governing game design |
| [Architecture and Coding Brief](docs/Apotheosis%20Architecture%20and%20Coding%20Brief.md) | Target architecture and acceptance |
| [Hybrid Development Cycle](docs/Hybrid%20Development%20Cycle.md) | Governing coordination, bounded execution (H4/H8), review and integration |
| [Codex Operating Constitution](docs/Codex%20Operating%20Constitution.md) | Execution within the Hybrid cycle |
| [Verification Policy](docs/Verification%20Policy.md) | Local-first evidence and explicit hosted-CI permission |
| [Development Lead Prompt](docs/Development%20Lead%20Prompt.md) | Lead session initialization |
| [Codex Starter Prompt](docs/Codex%20Starter%20Prompt.md) | Execution session handoff |
| [AGENTS.md](AGENTS.md) | Development entrypoint and precedence |
| [Module Registry](docs/Module%20Registry.md) | Reviewed module contracts, maturity, evidence and change boundaries |
| [Historical Index](docs/Historical%20Index.md) · [Evidence Register](docs/Evidence%20Register.md) | Historical documentation, pinned evidence and limitations |

Historical Game Design, phase plans, Technical Contract, Work Packages and Development Cycle are audit inputs, not competing governing instructions. Preserve valid historical evidence under the precedence in AGENTS.

## Running existing prototypes
See [prototype README](prototype/README.md) for current pinned launch, scoped native verification and historical reproduction commands. These are versioned experiments, not release builds of the latest design. Do not import old saves into incompatible candidates. Historical artifacts remain pinned; current technical and human acceptance are tracked separately in #37.

Title clearance is preliminary; no license selected. No campaign completion, final balance, or human acceptance claimed.
