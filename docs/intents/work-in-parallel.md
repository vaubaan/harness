---
title: Work in parallel without colliding
status: proposed
actors: [maintainer, coding-agent]
spec: ../spec/coding-agent-harness.md
last_reviewed: 2027-01-01
---

# Work in parallel without colliding

As a coding agent working in my own worktree while others work in theirs,
I want to see what they are changing before we merge, so that two of us
do not rewrite the same context. Nothing here is a rule: these are tools
an agent may use, and a project that ignores them works as before.

## Merge two branches without a conflict in a generated file

status: implemented
requires: generated-file, manifest
creates: generated-file
anchors: src/cli/merge-driver.ts, src/cli/merge-generated.ts, tests/integration/merge-driver.test.ts
spec: ../spec/coding-agent-harness.md#131-for-the-harnessed-project

## See what the other worktrees are changing

status: proposed
requires: intent, anchor
acceptance:
- One command lists every worktree of the repository with its branch, the docs it changed and the intents whose anchors it touches, uncommitted changes included.
- It marks the files and the intents that two worktrees both touch.
- Nothing is declared beforehand: no claim, no lock, no file written by the agent.
- `lint` never runs it and `AGENTS.md` holds no rule about it; `harn-guide` names it as a tool.

## See what moved on main under my branch

status: proposed
requires: doc
acceptance:
- The same command lists the docs that changed on the main branch since my branch started, and marks those my branch changed too.
- Offline, it reports from the last fetch and says so.
