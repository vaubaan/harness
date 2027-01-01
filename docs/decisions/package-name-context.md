---
title: The package is named @vaubaan/context, and a harness is what runs it
status: accepted
date: 2026-12-31
author: Vaubaan core
---

# The package is named `@vaubaan/context`, and a harness is what runs it

## Context

Since 2026 "harness" names the runtime around a model: the loop, the
tools, the permissions, the hooks. Claude Code, Codex, OpenCode and
Antigravity CLI are harnesses; the
[spec](../spec/coding-agent-harness.md) calls them engines. This package
is what they read: no daemon, no hook, no loop
([lint-in-ci-and-pre-commit](./lint-in-ci-and-pre-commit.md)). The name
describes the wrong object, and it ties the project to coding when the
same kernel can serve other kinds of work.

## Decision

From the next major version the package is `@vaubaan/context`, its CLI
`vaubaan-context`, its category "context as code". A **harness** is what
the spec called an engine; the word "engine" is retired. Shipped ids
start with `ctx-`, and everything the package keeps in a project outside
`docs/` lives under `.ctx/`: the manifest, the overrides, the reports.
Until that version, [public-npmjs-vaubaan-scope](./public-npmjs-vaubaan-scope.md)
and [harn-prefix](./harn-prefix.md) describe what is shipped; this file
replaces both on that day.

## Consequences

- No new doc, skill or message calls the package or its output a harness.
- No name the package ships says "code" or "coding": it carries no trade.
- All the names move in one major version, never one alone: `--engines`
  and the `engines:` field to `harnesses`, `harn-` to `ctx-` in skill ids
  and commands, the manifest, the overrides and `.vaubaan/` into `.ctx/`.
- The package ships no migration script and accepts no old name.
  The upgrade skill carries a note that lists each old name with its new
  one, and the project's agent does the move.
- `@vaubaan/harness` is deprecated with a pointer to the new name and is
  never reused.

## Rejected alternatives

### Keep `@vaubaan/harness`
OpenAI's "harness engineering" covers repository docs and linters, so the
practice fits. The noun does not: readers expect a runtime.

### `cosco` (context as code), `coco`
`cosco` is the name of a major shipping company and drops the Vaubaan
scope; `coco` is taken on npm and crowded in this field.

### The prefix `vc-`, or `context-`
`vc-` reads as "version control" and nobody guesses it from the package
name; `/context` is already a built-in command of several harnesses.

### Keep `.vaubaan/` next to a `.context-manifest.json`
Two places at the root for one tool; `.ctx/` matches the prefix.
