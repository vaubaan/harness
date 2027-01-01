# Decisions

Architecture decisions of the `@vaubaan/harness` project. Each file
contains the 4 required sections (Context, Decision, Consequences,
Rejected alternatives), validated by `lint:decision-schema`
(see [spec §10.2](../spec/coding-agent-harness.md)).

## Convention

**A decision file holds a structural decision in force**
([decisions-as-current-state](./decisions-as-current-state.md)):

- Only for a choice that is costly to reverse, where a real alternative was
  weighed, and that outlives its ticket. About 40 lines.
- One file per decision, `<slug>.md` in kebab-case, no numbering.
- When the decision changes, a new file replaces it; the old file is
  deleted, its option moves to Rejected alternatives, links are repointed.
- Each decision references at least one other decision or the spec; an
  orphan is flagged by `lint:orphan-decisions`. No decision carries
  `tracks:` (`lint:adr-no-tracks`).
- The French section titles are still accepted by the linter.

## Decisions in force

- [Generated files are merged by an opt-in driver in the clone's local git configuration](./merge-driver-local-opt-in.md) — `merge-driver` registers it on request, nothing committed; merges from three versions, never renders, never leaves markers in a generated file (unreleased).
- [The package is named `@vaubaan/context`, and a harness is what runs it](./package-name-context.md) — from the next major version: CLI `vaubaan-context`, ids in `ctx-`, everything local under `.ctx/`, "harness" for what we called engines; all names move together; no migration script, a note in the upgrade skill and the project's agent does the move (unreleased).
- [Every shipped skill and command carries the harn- prefix](./harn-prefix.md) — `/harn-intent`, `harn-spec-writer`; no collision with a project's or a user's own; `update` warns on an old id (unreleased).
- [A pillar is active when its folder exists, and only the README is required](./pillars-on-demand.md) — core = README + spec; every other pillar is activated by `add <pillar>`, with its linters, skill and command; `harn-guide` proposes, `harn-upgrade` migrates (unreleased).
- [An optional profiles pillar says who the project serves, their pains and gains](./profiles-pillar.md) — `docs/profiles/`, one file per user profile; intents name profiles as actors and the pains they relieve; the fit is a generated index (unreleased).
- [The view is derived on demand, local and self-contained](./context-view.md) — `vaubaan-harness view` renders `.vaubaan/graph.json` and one offline page from the shared parsers and the lint report; Markdown stays the only source (unreleased).
- [A review session edits the docs in place and a skill runs the loop](./review-loop.md) — snapshot of `docs/` and `README.md`, a local server behind a token, `harn-canvas-review` applies comments; never commits, never starts an engine (unreleased).
- [Lessons are extracted mechanically, judged by a skill, and land in project pillars](./lessons-from-reviews.md) — `lessons collect` then `harn-self-improve`; conversations opt-in; the harness ships the procedure, never the rules (unreleased).
- [An optional intents pillar holds user intents anchored to the code](./intents-pillar.md) — `docs/intents/`, one tree of intents, terminal intents with `anchors:` and `requires:` / `creates:`, `proposed` → `implemented` in the delivering PR, index rendered; no code parsing, no graph analytics (unreleased).
- [A decision file holds a structural decision in force](./decisions-as-current-state.md) — admission test, about 40 lines, no History; a replaced decision is deleted (2.1.0).
- [No agent personas, no code-quality judgment](./no-personas-no-code-judgment.md) — doc-skills only; one working rule in `AGENTS.md`, the team's workflow in `docs/workflow/`, its own personas in `docs/skills/` (2.0.0).
- [Generated files are committed](./generated-files-committed.md) — `AGENTS.md`, the engine folders and the manifest are versioned; `lint:generated-fresh` fails on a stale or edited copy (2.0.0).
- [Lint in CI and pre-commit, no Stop hook](./lint-in-ci-and-pre-commit.md) — no engine hook; lint runs in CI, in a git pre-commit hook and on demand (2.0.0).
- [The harness writes only files it owns and never merges](./safe-init.md) — one planner for `init` and `update`; conflicts listed before any write, `--preserve`, transaction with backup (1.4.0, no merge since 2.0.0).
- [Public release under `@vaubaan/harness`](./public-npmjs-vaubaan-scope.md) — public package on npmjs by trusted publishing; CLI and `.vaubaan/` unchanged (1.3.0).
- [Each renderer emits exactly what its engine reads](./engine-native-layouts-1-0.md) — Codex skills under `.agents/skills/`, YAML everywhere, no Codex commands, `CLAUDE.md` as the `@AGENTS.md` import (1.0.0).
- [One pivot source per skill, one pure renderer per engine](./multi-engine-pivot-format.md) — a single `*.skill.md` / `*.cmd.md` source, no templating.
- [TypeScript on Node, ESM only](./typescript-node-stack.md) — strict TypeScript, Node ≥20, ESM, distributed through npm.
- [Mechanical linters gate, the `harn-doc-audit` skill judges](./linters-mechanical-vs-skills.md) — every mechanizable check is a CI linter; the skill keeps judgment.
