---
title: Harness a project
status: implemented
actors: [maintainer]
spec: ../spec/coding-agent-harness.md
last_reviewed: 2026-12-12
---

# Harness a project

As a maintainer, I want my agents to share one context for the project so
that none of them works from stale or private instructions.

## Render the harness into the project

creates: generated-file, manifest
anchors: src/cli/init.ts, src/cli/plan-render.ts, src/render.ts, tests/integration/init.test.ts
spec: ../spec/coding-agent-harness.md#8-composition-umbrella--skills--commands

## Grow the context with the project

A project that just started is not asked for what it does not need yet.

### Start with a README alone

creates: generated-file, manifest
anchors: src/pillars.ts, src/linters/doc-layout.ts, src/linters/cardinal-files.ts, src/cli/check.ts, tests/integration/pillars.test.ts
spec: ../spec/coding-agent-harness.md#912-active-pillars

### Add a pillar the day the project needs it

requires: manifest
creates: pillar, generated-file
anchors: src/cli/add.ts, src/pillars.ts, src/render.ts, tests/integration/add.test.ts
spec: ../spec/coding-agent-harness.md#912-active-pillars

### Be told when a pillar is worth adding

requires: pillar
anchors: src/skills/harn-guide.skill.md, src/renderers/common.ts, tests/integration/pillars.test.ts
spec: ../spec/coding-agent-harness.md#72-harness-skills

## Keep the render current

### Update to the installed version

requires: manifest
creates: generated-file
anchors: src/cli/update.ts, src/cli/update-transaction.ts, tests/integration/update.test.ts
spec: ../spec/coding-agent-harness.md#updating-an-existing-installation

### Move to a newer harness version

requires: manifest
creates: generated-file
anchors: src/skills/harn-upgrade.skill.md, src/commands/harn-upgrade.cmd.md, tests/integration/harness-skills.test.ts
spec: ../spec/coding-agent-harness.md#72-harness-skills

### Keep a generated file as the project's

requires: manifest, generated-file
creates: preserved-file
anchors: src/cli/managed-paths.ts, src/cli/update-manifest.ts, tests/integration/init-safe.test.ts

### Move a project to the new names

status: proposed
requires: manifest, generated-file
creates: manifest, generated-file
acceptance:
- The upgrade skill holds a note for this version that lists each old name with its new one: the package, the CLI, `--engines` and the `engines:` field of a skill, the `harn-` skill ids and commands, the manifest, the overrides folder, `.vaubaan/`.
- The package ships no migration script and accepts no old name: the project's agent does the move from the note.
- On a fixture of the previous major, an agent that follows the note ends with `.ctx/`, ids in `ctx-`, no old path left, and a `lint` that passes.

## Work with every engine the team runs

### Change the engines

requires: manifest
creates: generated-file
anchors: src/cli/init.ts, tests/integration/init.test.ts

### Render the harness for Antigravity CLI

requires: manifest
creates: generated-file
anchors: src/renderers/antigravity.ts, src/renderers/agents-skills.ts, src/render.ts, src/render.test.ts, tests/integration/init.test.ts
spec: ../spec/coding-agent-harness.md#43-native-engine-layouts-reference

### Find the skill behind a command alias

requires: manifest
creates: generated-file
anchors: src/renderers/common.ts, src/skills/harn-guide.skill.md, src/render.test.ts
spec: ../spec/coding-agent-harness.md#8-composition-umbrella--skills--commands

## Try a skill before proposing it upstream

requires: manifest
creates: generated-file
anchors: src/loader.ts, src/render.ts, tests/integration/update.test.ts
spec: ../spec/coding-agent-harness.md#11-gitignored-overrides

## Version the team's own skills with the project

creates: generated-file
anchors: src/loader.ts, src/cli/plan-render.ts
spec: ../spec/coding-agent-harness.md#912-optional-pillars

## Back out of the harness

requires: manifest
anchors: src/cli/uninstall.ts, tests/integration/uninstall.test.ts
