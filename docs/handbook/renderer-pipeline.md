---
title: Renderer pipeline
tracks:
  - src/render.ts
  - src/renderers/common.ts
  - src/renderers/claude-code.ts
  - src/renderers/codex-cli.ts
  - src/renderers/antigravity.ts
  - src/renderers/agents-skills.ts
  - src/renderers/opencode.ts
  - src/renderers/index.ts
  - src/renderers/intents-index.ts
  - src/renderers/profiles-index.ts
  - src/pillars.ts
  - src/parser/schemas.ts
  - src/parser/common.ts
last_reviewed: 2026-12-12
---

# Renderer pipeline — handbook

How `*.skill.md` / `*.cmd.md` sources become each engine's native files plus `AGENTS.md` and `CLAUDE.md`. Spec: [§4](../spec/coding-agent-harness.md#4-multi-engine-composition) and [§8](../spec/coding-agent-harness.md#8-composition-umbrella--skills--commands); decisions: [pivot format](../decisions/multi-engine-pivot-format.md), [engine-native layouts](../decisions/engine-native-layouts-1-0.md).

## Start here

- [`src/render.ts`](../../src/render.ts) — `render()`, the pure orchestrator: merge, per-engine loop, root files.
- [`src/renderers/common.ts`](../../src/renderers/common.ts) — shared frontmatter helpers and `buildUmbrellaBody`, the text of every project's `AGENTS.md`.
- [`src/parser/schemas.ts`](../../src/parser/schemas.ts) — the strict Zod schemas of the two pivot formats.

## Invariants

- Parse → render is pure: `render()` never touches the disk; `planInit` reads the project's skills, its active pillars, its intent and profile files and passes them in. Writes, tracking and conflicts belong to the CLI planner ([file lifecycle](./uninstall.md)).
- Rendered output is skills, commands, `AGENTS.md`, with claude-code only `CLAUDE.md` as the single `@AGENTS.md` line, and, while their pillar is active, the indexes `docs/intents/README.md` and `docs/profiles/README.md` ([intents pillar](./intents-pillar.md), [pillars on demand](./pillars-on-demand.md)). No agent, hook, MCP or settings file.
- A skill with `pillars:` is dropped before the per-engine loop unless one of them is active, and its command follows it (a command is rendered only when its skill was). `activePillars` omitted means every pillar: that is the `render` preview, which reads no project.
- Both pivot schemas are `.strict()`: an unknown frontmatter key is a parse error, so a typo fails the build instead of silently dropping a skill.
- Every engine gets YAML frontmatter from one serializer; skills emit `name` (= directory name, per the Agent Skills format) and `description`, OpenCode commands only `description`.

## Traps

- OpenCode also reads `.claude/skills/` and `.agents/skills/`: `render()` processes it last and omits its own copy of a skill another rendered engine already exposes. Its **command** is still written to `.opencode/commands/`.
- Codex and Antigravity CLI share one renderer (`agents-skills.ts`) and one folder: with both, `render()` keeps the first file per path. They render no command at all: the skill is invoked by its id.
- The doc-first lines of `buildUmbrellaBody` cite a skill by id, then its command only if a rendered engine has one: on a Codex- or Antigravity-only project an alias in `AGENTS.md` would name nothing.
- `buildUmbrellaBody` holds a line per active pillar and one sentence naming the inactive ones; that sentence mentions `harn-guide` only while the skill is exposed (an override may disable it).
- Any change to `buildUmbrellaBody` changes the committed `AGENTS.md` of every harnessed project, this repo included: run `update .` here, and expect `lint:generated-fresh` to fail downstream until they update.

## Debug

- **A command is missing** — on Codex and Antigravity CLI that is expected; elsewhere its `invokes_skill` was not rendered on that engine ([capabilities matrix](./capabilities-matrix.md)), or the skill's pillar is not active in the project.
- **An OpenCode skill file is missing** — expected when Claude Code, Codex or Antigravity CLI is also rendered.
