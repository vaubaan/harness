# Handbook

What the code of `@vaubaan/harness` does not say: entry points, cross-file invariants, traps, procedures. One `<slug>.md` per feature, no numbering; each declares the code it depends on in `tracks:` (drift warning past 10 commits, `lint:tracks-drift`).

- [Renderer pipeline](./renderer-pipeline.md) — sources to native engine files, `AGENTS.md`, `CLAUDE.md`.
- [Capabilities matrix](./capabilities-matrix.md) — when a skill is skipped or rendered degraded for an engine.
- [Linters architecture](./linters-architecture.md) — the linter contract, the report, drift and freshness traps.
- [CLI package resolution](./cli-package-resolution.md) — how the content root is found in `src/` and `dist/`.
- [Overrides loading](./overrides-loading.md) — `.harness-overrides/` merge order and its traps.
- [Project skills](./project-skills.md) — `docs/skills/` rendered alongside the built-in skills.
- [Quality pillar](./quality-pillar.md) — `docs/quality/code-quality.md`.
- [Pillars on demand](./pillars-on-demand.md) — the registry, `add`, what makes a pillar active, the profiles pillar.
- [Intents pillar](./intents-pillar.md) — `docs/intents/`: grammar, linters, the generated index.
- [File lifecycle](./uninstall.md) — path checks, `init` re-runs, `uninstall`.
- [Updating a project](./project-update.md) — manifest migrations, backup and rollback, 1.x leftovers.
- [Context view and review sessions](./context-view.md) — the graph, the offline page, the local review server and its traps.
- [Lessons from reviews](./lessons.md) — what `lessons collect` reads, and why it reads pull requests.
- [Merge driver for generated files](./merge-driver.md) — the optional git merge driver, what it merges from three versions, why it never renders.
