---
title: Generated files are merged by an opt-in driver in the clone's local git configuration
status: accepted
date: 2027-01-01
author: Vaubaan core
---

# Generated files are merged by an opt-in driver in the clone's local git configuration

## Context

Generated files are committed
([generated-files-committed](./generated-files-committed.md)), so two
branches that each re-render conflict on the manifest's fingerprints and
on the intents index, although the resolution is always mechanical. With
several agents each in a worktree, every rebase stops there. The harness
never merges into a file it does not own ([safe-init](./safe-init.md))
and adds no rule to a project's workflow.

## Decision

`merge-driver` registers a git merge driver for the generated paths in
the clone's local configuration and attributes, on request; nothing is
committed. The driver merges a generated file from its three versions
alone (the manifest by entry, the intents index by file), keeps the
current side when that fails, and never renders.
Contract: [spec §13.1](../spec/coding-agent-harness.md#131-for-the-harnessed-project).

## Consequences

- A rendered index keeps one block per source file, sorted by file name:
  that is what makes its merge equal to its render.
- A generated file never holds conflict markers; a stale one is the
  linter's business (`lint:generated-fresh`), not the driver's.
- Nothing may assume every generated file has a fingerprint: the merge
  drops the one it cannot know.
- CI and platform-side merges never depend on the driver; the marked
  block in the local attributes file is the only place the harness
  writes into a file it does not own, and `uninstall` removes it.

## Rejected alternatives

### A committed `.gitattributes`
It is the project's file, and each clone would still need the local
configuration for it to do anything.

### Re-render in a post-merge hook
Hooks belong to the project's hook manager, do not run the same way on a
rebase, and leave a commit whose generated files are stale.

### A `resolve` command run after the conflict
Simpler, but every step of a rebase still stops and waits for it.

### Git's built-in union merge
It orders two additions by side, not by file name: the result is not the
render.
