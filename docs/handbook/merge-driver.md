---
title: Merge driver for generated files
tracks:
  - src/cli/merge-driver.ts
  - src/cli/merge-generated.ts
  - src/renderers/intents-index.ts
  - tests/integration/merge-driver.test.ts
last_reviewed: 2027-01-01
---

# Merge driver for generated files — handbook

The optional git merge driver that keeps two branches from conflicting on the files the harness generated. Spec: [§13.1](../spec/coding-agent-harness.md#131-for-the-harnessed-project); decision: [merge-driver-local-opt-in](../decisions/merge-driver-local-opt-in.md).

## Start here

- [`src/cli/merge-driver.ts`](../../src/cli/merge-driver.ts) — `mergeDriverCommand` (install, `--remove`), `mergeFile` (what git calls through the hidden `merge-file` command), `removeMergeDriverIfAny` (called by `uninstall`).
- [`src/cli/merge-generated.ts`](../../src/cli/merge-generated.ts) — the pure merges: `mergeManifest`, `mergeIntentsIndex`, `mergeText`.

## Invariants

- The driver never renders. Git calls it while the merge is still in memory: the working tree holds the current side only, so the merged `docs/` is not readable yet. Every merge works from the three versions git hands over and nothing else.
- `mergeFile` always exits `0` for a path the manifest lists, and writes conflict markers into none of them. A stale generated file is reported by `lint:generated-fresh`; a conflict would stop a rebase for something `update` repairs.
- For a path the manifest does not list (a project's own file inside `.claude/skills/`, a preserved file), it runs `git merge-file` and returns what git would.
- The merged manifest has no fingerprint for a file both sides changed. `update` rewrites a generated file without a fingerprint, so it never reports `modified harness file` after a merge.
- `mergeIntentsIndex` relies on the shape `buildIntentsIndex` writes: one block per intent file, a level-1 line linking `./<file>` then lines indented by two spaces, blocks sorted by file name. Changing the render means changing the parser in the same commit.

## Traps

- On a rebase the sides are swapped: "ours" is the branch being rebased onto, "theirs" the commit being replayed. Keeping ours therefore drops the replayed commit's version of the file; the final `update` brings it back.
- The attributes live in `info/attributes` of the common git directory (`git rev-parse --git-path info/attributes`), shared by every worktree of the clone: one opt-in serves them all, and a clone made later has none.
- The driver command is stored in the local git config as text. The default, `npx @vaubaan/harness merge-file`, resolves the version installed in the project; in this repository, which is the package itself, use `--command "node dist/cli/index.js"`.
- If the command cannot run (package removed, no Node), git reports an ordinary conflict on the file: nothing is lost. `uninstall` removes the driver for that reason.
- GitHub merges and rebases pull requests on its side without local drivers: a pull request can still show a conflict on `.harness-manifest.json`. Rebase locally, where the driver runs.
- The tests make git run the CLI from the sources through `vite-node`, which ships with Vitest: no build is needed, and each merge costs about a second.

## Settings outside the repo

- `merge.vaubaan-harness.name` and `merge.vaubaan-harness.driver` in the clone's local git config.
- The block between `# >>> vaubaan-harness merge-driver` and `# <<< vaubaan-harness merge-driver` in `info/attributes`: one pattern per managed location of [`managed-paths.ts`](../../src/cli/managed-paths.ts) (`managedPatterns`). Lines outside the block are the user's and are kept.

## Procedures

- Opt in: `npx @vaubaan/harness merge-driver` at the root of the repository. Opt out: the same with `--remove`.
- After a merge or a rebase that went through the driver, run `update .` and commit if it wrote something: at least the manifest gets its fingerprints back.
