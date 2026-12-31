---
title: The package is named @vaubaan/context, not a harness
status: proposed
date: 2026-12-31
author: Vaubaan core
---

# The package is named `@vaubaan/context`, not a harness

## Context

Since 2026 "harness" names the runtime around a model: the loop, the
tools, the permissions, the hooks. Claude Code, Codex, OpenCode and
Antigravity CLI are harnesses; the
[spec](../spec/coding-agent-harness.md) calls them engines.
This package is what they read: no daemon, no hook, no loop
([lint-in-ci-and-pre-commit](./lint-in-ci-and-pre-commit.md)). The name
describes the wrong object, and it ties the project to coding when the
same schema, linters and views can serve other kinds of work.

## Decision

The package is `@vaubaan/context` and its category is "context as code":
the schema, the integrity constraints and the views of a project's
context. A **harness** is what the spec called an engine: Claude Code,
Codex, OpenCode, Antigravity CLI; the word "engine" is retired. Both
renames ship in the next major version; until then
[public-npmjs-vaubaan-scope](./public-npmjs-vaubaan-scope.md) stays in
force, and this file replaces it on that day.

## Consequences

- No new doc, skill or message calls the package or its output a harness.
- The name carries no trade: nothing in the package name, the CLI name or
  the shipped ids may say "code" or "coding".
- `--engines` becomes `--harnesses`, in the CLI, the manifest and the
  spec, with the old flag accepted for one major version.
- Every name derived from "harness" (the CLI, the `harn-` prefix of
  [harn-prefix](./harn-prefix.md), `.harness-manifest.json`,
  `.harness-overrides/`) changes in the same major version, with an alias
  or a migration in `harn-upgrade`; none is renamed alone.
- `@vaubaan/harness` keeps receiving a deprecation notice that points to
  the new name; it is never reused for something else.

## Rejected alternatives

### Keep `@vaubaan/harness`
OpenAI's "harness engineering" covers repository docs and linters, so the
practice fits. The noun does not: readers expect a runtime.

### `cosco` (context as code)
Free on npm and short, but it is the name of a major shipping company,
and an unscoped name drops the Vaubaan scope the CLI and `.vaubaan/`
already carry.

### `coco`
Taken on npm, and crowded in this field (the COCO dataset, Confidential
Containers).
