# Changelog

All notable changes to `@vaubaan/harness` are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- `merge-driver [dir]`, optional: registers a git merge driver for the generated files in the clone's local git configuration, so two branches that each re-rendered (two agents in two worktrees that each added an intent) merge or rebase without a conflict on `.harness-manifest.json` or `docs/intents/README.md`. The manifest is merged entry by entry and the intents index file by file; another generated file that does not merge cleanly keeps the current side, and `lint:generated-fresh` asks for an `update`. Nothing is committed, a clone that did not run it is unchanged, `--remove` and `uninstall` take it out. Platform-side merges do not run it. Decision: [merge-driver-local-opt-in](docs/decisions/merge-driver-local-opt-in.md).

## [3.1.0] — 2026-12-17

### Added
- **Antigravity CLI engine** (`--engines=antigravity`): `AGENTS.md` and `.agents/skills/`, the folder Codex reads too; with both engines each skill is rendered once, and dropping `codex-cli` no longer drops the skills an Antigravity agent reads. Paths checked against Antigravity's documentation, the engine not run: [research note](docs/research/2026-12-12-antigravity-cli.md). No `.agents/rules/` and no `.agents/hooks.json`, for the reasons the note gives.
- `lessons collect`: the opt-in `claude-code` source also reads the working rules kept in Claude Code's memory folder (`feedback` and `project` facts, never `user` or `reference`); `/harn-improve` proposes to move each one into the pillar every engine reads.

### Changed
- `AGENTS.md` names every skill its doc-first rules cite by its id, followed by its command when a rendered engine has one (`harn-intent-writer`, `/harn-intent <verb + object>`): on Codex and Antigravity CLI, which have no command files, the id is what the agent loads. `harn-guide` says so.
- Shipped skills no longer list their engines: they are rendered for every engine, including those added later.

### Migration
- Nothing to do: `update .` rewrites `AGENTS.md`. To add Antigravity CLI, re-run `init . --engines=<your engines>,antigravity`. A project skill or override that lists `engines:` is not rendered for `antigravity` until the list names it, or drops the field.

## [3.0.1] — 2026-11-22

### Fixed
- `lint:intent-graph` ignores `deprecated` intents, as `lint:intent-anchors` does: an entity that only deprecated intents require no longer warns, and an entity that only a deprecated intent creates no longer counts as created.

## [3.0.0] — 2026-11-22

**Breaking.** Pillars are active by presence and only the README is required. A project that has the six former pillars is unaffected; see Migration.

### Changed
- **Every shipped skill and command is prefixed with `harn-`**, so none collides with a project's or a user's own: `/harn-spec`, `/harn-intent`, `/harn-upgrade`; `harn-spec-writer`, `harn-guide`. `update` replaces the files and warns on a project skill, an override or a `disable.yaml` entry that still names an old id. Decision: [harn-prefix](docs/decisions/harn-prefix.md).
- **Only `README.md` is required.** README and spec are the core; every other pillar (decisions, handbook, tests, workflow, quality, intents, profiles) is active when its folder under `docs/` exists and leaves no trace otherwise: no linter, no skill, no command, no line of `AGENTS.md`. Decision: [pillars-on-demand](docs/decisions/pillars-on-demand.md); spec §9.1.2.
- Skills are rendered per pillar: a shipped skill declares `pillars:` and is rendered while one of them is active. A project with a README alone receives seven skills instead of thirteen. Project skills and overrides may use the field.
- `lint:doc-layout` no longer requires any folder; it fails on a pillar folder that holds no file, which git would not record. `lint:cardinal-files` requires the test plans and the workflow only once their folder exists. `lint:spec-has-content` warns when there is no spec at all.
- `check` requires the README and the `.gitignore` entries, no folder.
- `AGENTS.md`: the map and the doc-first rules hold a line only for an active pillar; one line names the pillars not added yet. Its last section is titled "Skills".
- The intents index is rendered while `docs/intents/` exists, even empty; deleting the last intent file no longer removes the pillar, deleting the folder does.
- `harn-doc-audit` audits the active pillars only and never reports an inactive pillar as a gap.
- Workflow: a branch is named after what it does, never after a conversation or ticket number alone; a release adds its entry to `harn-upgrade`.
- The linters `decision-schema`, `cross-links`, `intent-vocabulary` and `tracks-drift` read through the shared readers of `src/parser/docs.ts`; no change of result.

### Added
- `vaubaan-harness add <pillar> [dir]`: activates a pillar. Writes its starter files without overwriting anything, then re-renders so its skill, command and `AGENTS.md` lines appear.
- The `harn-guide` skill, always rendered: how to work in a harnessed project, and for each inactive pillar the sign that the project now needs it. The agent proposes `add <pillar>`; the human decides.
- The `harn-upgrade` skill and `/harn-upgrade`, always rendered: moves a project to a newer version and applies the migration notes of every version crossed. The notes live in the skill; a test fails when the current minor has no entry.
- The `docs/profiles/` pillar: one file per kind of user, with ranked pains and gains and the evidence behind them (`hypothesis` until validated). An intent's `actors:` are then profiles, and a terminal intent declares `relieves:` / `delivers:`. The generated `docs/profiles/README.md` shows which intent serves which pain and which pain nothing relieves. Linters `lint:profile-schema` and `lint:intent-profiles`; written by `harn-intent-writer`, audited by `harn-doc-audit`. Decision: [profiles-pillar](docs/decisions/profiles-pillar.md); spec §9.1.4.
- Templates `profile`, `decisions-index`, `handbook-index`.
- `vaubaan-harness view`: the context graph (`.vaubaan/graph.json`) and its view (`.vaubaan/view/index.html`), one offline page with a map of the context (one card per document, grouped by pillar, the links between documents drawn at rest; selecting a card gathers its neighbours of every kind around it and fades the rest) and the overview, intents, vocabulary, decisions, linters and skills views. Every node has a stable id, a domain (harness, project, local), its source line and its lint issues. Library entry `@vaubaan/harness/view`.
- Review sessions: `vaubaan-harness review start | next | reply | comment | note | status | keep | discard`. The view served on the local machine behind a token, rebuilt within a second of a doc change, with before / now / differences and the lint delta; comments handed over to the agent in batches; `discard` restores `docs/` and `README.md` byte for byte. Skill `harn-canvas-review`, command `/harn-canvas`.
- Lessons from reviews: `vaubaan-harness lessons collect` extracts patch events from the history, pull requests the skill saved, archived review threads and, when enabled in `.harnessrc` (`lessons.sources`), Claude Code conversations. Skill `harn-self-improve`, command `/harn-improve`.
- Handbooks [context-view](docs/handbook/context-view.md) and [lessons](docs/handbook/lessons.md).
- Contract for the context view, review sessions and lessons from reviews, before any code: spec §0 (*context graph*, *view*, *review session*, *comment*, *lesson*), §0.2 (three domains: harness, project, local), §1.1 (one local server during a review session; conversation histories read only on opt-in), §7, §10.4, §10.5; decisions [context-view](docs/decisions/context-view.md), [review-loop](docs/decisions/review-loop.md), [lessons-from-reviews](docs/decisions/lessons-from-reviews.md); the intents of [review-the-context](docs/intents/review-the-context.md).

### Fixed
- `lint:intent-vocabulary` reads the Vocabulary **table** the spec template writes (first cell of each row, header and `<PLACEHOLDER>` rows skipped), not only `- **term**` bullets: a spec written from the template had no recognized term.
- The test suite no longer writes into the repository being committed when the pre-commit hook runs it from a git worktree (inherited `GIT_DIR` / `GIT_INDEX_FILE`).

### Removed
- The hidden `stop-hook` command, a no-op kept through 2.x for hook entries written by 1.x.
- `RenderInput.hasQualityDoc`, replaced by `activePillars`.

### Migration
`/harn-upgrade`, or by hand: `npm i -D @vaubaan/harness@3`, `npx @vaubaan/harness update .`, commit. Then replace the old command names (`/spec`, `/intent`…) in your own docs and scripts, and rename what `update` warns about in `docs/skills/` and `.harness-overrides/`. If they apply: delete a pillar folder you kept only for the lint and run `update .`; remove a leftover `@vaubaan/harness stop-hook` entry from `.claude/settings.json` or `.codex/hooks.json`, which now fails instead of doing nothing; replace `hasQualityDoc` in a programmatic `render()` call.

## [2.4.0] — 2026-11-10

### Changed
- The package description on npmjs.com reads *Project context as code*, the tagline the README and its hero already carry (was *Project conventions as code*). No code change.

## [2.3.1] — 2026-11-10

### Changed
- README: six hand-rendered SVG illustrations (hero, two databases, how it works, terminal, the intent tree as an OKR tree, the agent decision tree) replace every Mermaid block. Each ships in light, dark and auto-adapting variants under `.github/readme/`, generated by `scripts/readme-assets.py`, and is referenced by absolute URL so npmjs.com, which renders no Mermaid, shows the same page as GitHub. No code change.

## [2.3.0] — 2026-11-10

### Changed
- The journeys pillar is the **intents** pillar: `docs/intents/`, one file per level-1 intent, index `docs/intents/README.md`. The word *journey* is gone: every node is an intent, a file is a level-1 intent, its opening paragraph is the intent statement. Skill `intent-writer`; one command `/intent [verb + object]` replaces `/journey` and `/story`; linters `lint:intent-*` replace `lint:journey-*`; `--pillar intents`. Decision: [intents-pillar](docs/decisions/intents-pillar.md).
- Every heading of an intent file is an **intent**; a node with no sub-intent is a *terminal intent* (was *leaf*). Spec §9.1.3, skills, template and linter messages updated. No format change.
- Parser API (exported through `@vaubaan/harness/parser`): `JourneyParse` → `IntentFile` (its `story` field → `statement`), `JourneyNode` → `IntentNode` (`isLeaf` → `isTerminal`), `ParsedJourney` → `ParsedIntentFile`, `JourneyError` → `IntentError`, `parseJourney` → `parseIntentFile`, `listJourneyFiles` / `readJourneys` / `loadJourneys` → `listIntentFiles` / `readIntentFiles` / `loadIntentFiles`, `JOURNEYS_DIR` / `JOURNEYS_INDEX_PATH` → `INTENTS_DIR` / `INTENTS_INDEX_PATH`, `JOURNEY_STATUSES` / `JourneyStatus` / `JourneyFrontmatter` → `INTENT_STATUSES` / `IntentStatus` / `IntentFrontmatter`, `Schemas.Journey` → `Schemas.Intent`, `LEAF_FIELDS` → `TERMINAL_FIELDS`.

- README rebuilt around the model *two personas, one codebase, two databases*: the meta database (`docs/` and its rendered views) next to the code database; Set up, Day to day and For your agent guides, folded; the loop and the pillar examples as Mermaid and folded blocks. Spec §0 defines **Meta database** and **code database**; §9.1.3 reads the intent tree as an OKR tree.

### Added
- A command argument may declare `required: false`; Claude Code command files render it, an argument is required by default.

### Migration
- `git mv docs/journeys docs/intents`, then `update .`; replace `/story` and `/journey` by `/intent` in your own docs; rename `lint:journey-*` ids in any lint config override. `update` carries the recorded index over to `docs/intents/README.md`; run before the move, it removes the old `docs/journeys/README.md` and warns until the folder is moved.

## [2.2.0] — 2026-11-09

The optional `docs/journeys/` pillar: what the user does and wants, at every scale, anchored to the code. Decision: [journeys-pillar, now intents-pillar](docs/decisions/intents-pillar.md); contract: spec §9.1.3.

### Added
- Spec §9.1.3 and the `journeys-pillar` decision: one file per level-1 intention, nested nodes, leaves with `anchors:`, `requires:` / `creates:` (entities of the spec vocabulary) and `acceptance:`; statuses `proposed` → `implemented` → `deprecated`.
- Template `journey.md.tmpl`.
- The harness's own journeys: `harness-a-project`, `keep-docs-honest`.
- Four linters for the pillar, no-ops without `docs/journeys/` and selected by `lint --pillar journeys`: `lint:journey-schema` (strict frontmatter, node grammar, required `anchors:` / `acceptance:`, `spec` paths resolve), `lint:journey-anchors` (every anchor matches a file), `lint:journey-vocabulary` (every `requires:` / `creates:` entity is a Vocabulary term of a linked spec; a warning when no linked spec has a Vocabulary section), `lint:journey-graph` (warns when a leaf requires an entity no leaf creates).
- `lint:tracks-drift` covers `docs/journeys/`: a journey's tracked paths are the union of its anchors.
- The rendered index `docs/journeys/README.md`: written by `init` and `update` while a journey exists, recorded in the manifest, checked by `lint:generated-fresh`, refused in `.gitignore`, removed with the last journey. A journey that does not parse fails the render.
- `AGENTS.md` lists `docs/journeys/` in its project map when the pillar holds a journey.
- Skill `journey-writer`, invoked by two commands: `/journey [name]` writes or extends a journey one anchored node at a time (three questions on a greenfield scope, extraction from the code's entry points on a mature one); `/story <intent>` adds a `proposed` leaf with its acceptance criteria before any code, and refuses an entity no linked spec defines. 9 skills, 10 commands, 19 linters.
- `AGENTS.md` doc-first rule, when the pillar holds a journey: a visible change of behavior starts with a `proposed` leaf (`/story <intent>`), never with the code.
- `doc-audit` audits the journeys pillar: spec without journey, `implemented` leaf without a test anchor, `proposed` leaf pending for N commits, acceptance criteria lost at delivery, leaves that state a rule or an implementation.
- `drift-detector` reads journey anchors: an anchor to a deleted file or an entity gone from the spec vocabulary is hard drift; a code branch without a node or a `proposed` leaf already coded is soft drift; an entry point anchored by a journey leaf is no longer reported as undocumented code.
- `handbook-writer` links the journey leaf that anchors the feature, without restating it.

### Changed
- The `AGENTS.md` Doc-skills list names every command of a skill, in command order (`journey-writer` (`/journey`, `/story`)); it kept only the last one. Run `update .` to refresh the committed file.

### Migration
None required. Run `update .` to refresh `AGENTS.md`. The pillar is optional: start it with `/journey` on a mature project, or `/story <intent>` before the next visible change.

## [2.1.0] — 2026-10-27

Docs say only what the code does not. The writer skills now apply a content test and a size target to every pillar, so an agent reads less and finds the rule in force. Decision: [a decision file holds a structural decision in force](docs/decisions/decisions-as-current-state.md).

### Changed
- `decision-record-writer`: an admission test (costly to reverse, a real alternative weighed, outlives the ticket) decides whether an ADR is written at all, with a table of where the rest goes. About 40 lines, 60 at most. No `## History` section: a replaced decision is deleted and its option moves to Rejected alternatives.
- `handbook-writer`: only entry points, cross-file invariants, traps, what lives outside the repo, manual procedures and debug. 30-60 lines, 80 at most. Never a description of files, functions, routes or fields.
- `test-plan-writer`: scope, stack, conventions and known gaps. The plans never list covered scenarios: the test titles are their source of truth. 20-50 lines; `tracks:` lists runner configs and test infrastructure.
- `spec-writer`: a content test (a rule someone could disagree with or test, said once), 50-100 lines; `stable` is set by the PR that delivers the feature.
- `workflow-writer`: a content test (nothing readable in `.github/workflows/`), 60-100 lines.
- `doc-audit` and `drift-detector` check specs against test files and known gaps, not against scenario lists.
- Templates `handbook`, `integration-tests`, `e2e-tests` and `decision` follow the new formats. The `AGENTS.md` project map describes handbooks and test plans accordingly.

### Migration
None required: no linter or file format changes. Existing docs are rewritten to the new targets at their own pace, with `/handbook`, `/test-plan`, `/decision`.

## [2.0.0] — 2026-10-22

Breaking. The harness narrows to one job: keep a project's context in `docs/`, render it for the engines the project uses, lint it in CI. Decisions of 2026-10-22: no MCP, no code merge (`no-mcp-no-code-merge`), [lint in CI and pre-commit](docs/decisions/lint-in-ci-and-pre-commit.md), [generated files committed](docs/decisions/generated-files-committed.md), engine choice mandatory (`engine-choice-mandatory`), [no personas, no code judgment](docs/decisions/no-personas-no-code-judgment.md), [decisions as current state](docs/decisions/decisions-as-current-state.md).

### Removed
- The four agent personas (`coding`, `review`, `merge`, `planning`), the `*.agent.md` pivot format and the `.<engine>/agents/` output. The harness imposes one working rule, doc-first, and asks the team to write its workflow in `docs/workflow/`.
- The Stop hook: no `.claude/settings.json`, `.codex/hooks.json` or OpenCode plugin is written; `src/stop-hook/` and the `.harness/` state are gone. `lint` runs in CI, in the project's pre-commit hook and on demand. The `stop-hook` command stays as a hidden no-op until 3.0 so a 1.x hook entry does not fail every turn.
- `clean-code-guardian` and `/clean-code`. The optional `docs/quality/` pillar stays and is read directly by agents.
- MCP rendering: `--with-mcp`, the context7 registry and the `.mcp.json`, `.codex/config.toml`, `.opencode/opencode.json` outputs.
- Code-driven merge of shared configuration files and the entry ownership it recorded (`hookConfigs`, `opencodeConfig`, `mcpConfig`, `stopHookInstalled`, `stopHookEngines`).
- `--no-stop-hook`, and the default "all engines" when `--engines` is omitted.

### Added
- `lint --only <ids>` runs a subset of linters; the `drift-detector` skill uses it as a pre-flight.
- `update` prunes the directories its removals leave empty, like `init`.
- `lint:generated-fresh`: renders with the manifest's engines and overrides and fails when a committed generated file differs, is missing or is stale.
- A `## Checks` section in `AGENTS.md`: run `lint` before committing; generated files are committed and never edited by hand.
- `coding-workflow.md` template: optional `## Languages` section (docs, code, domain), asked by `/workflow`.
- `/spec` is progressive: three questions on a greenfield subsystem, extraction from the code on a mature one, one section at a time after.

### Changed
- Decisions are current state: superseded ADRs are deleted and folded into a `## History` line of their successor; the decisions index lists only decisions in force. First compaction pass: 10 files removed, the pillar halved.
- Generated files (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.codex/`, `.agents/`, `.opencode/`, `.harness-manifest.json`) are committed. `lint:gitignore-harness` and `check` now require only `.harness-overrides/` and `.vaubaan/` to be ignored, and fail when a generated path is ignored.
- `--engines` is required on `init` and `render`. `update` keeps the manifest's engines.
- `init` and `update` leave `.claude/settings.json`, `.codex/hooks.json` and every MCP file untouched; a manifest that still lists one drops it with a warning. When a settings file still contains the 1.x Stop hook command, `init` and `update` ask you to remove the entry.
- Linters: 15. Skills: 8. Commands: 8.

### Migration
1. `npm i -D @vaubaan/harness@2` then `npx vaubaan-harness update .`: stale agent files and the OpenCode plugin are removed, released files are left in place.
2. Remove the `npx -y @vaubaan/harness stop-hook` entry from `.claude/settings.json` or `.codex/hooks.json` if you had one.
3. Remove `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.codex/`, `.agents/`, `.opencode/`, `.harness-manifest.json`, `.harness/` and `.mcp.json` from `.gitignore`; keep `.harness-overrides/` and `.vaubaan/`. Commit the generated files.
4. Run `npx vaubaan-harness lint` in CI and add it to your pre-commit hook.
5. If you used `--with-mcp=context7`, the entry 1.x added to your engine configuration is now yours; keep or delete it.

## [1.4.0] — 2026-10-14

### Changed
- `init` never overwrites or deletes a file it does not own. It now shares the `update` planner: existing generated files outside the manifest, or edited since, stop the run before any write and are all listed; shared configurations are merged entry by entry; changes go through one transaction with a backup. See [the decision](docs/decisions/safe-init.md).
- `init` accepts `--preserve <paths>` and `--backup-dir <dir>`, and loads a `.harness-overrides/` folder in the project by default, like `update`.
- `--with-mcp` adds its servers to an existing `.mcp.json` and records only those entries (`mcpConfig` in the manifest). An existing `.codex/config.toml` is left untouched; `init` prints the block to add.
- `uninstall` keeps a generated file edited since the harness wrote it, with a warning.

### Fixed
- `init` replaced an existing `.claude/settings.json`, `.codex/hooks.json`, `.mcp.json` or `.codex/config.toml`, and `uninstall` then deleted it.
- `init` after `update` dropped preserved files, user hooks and their ownership.
- `init` → `update` → `uninstall` left `{"hooks":{"Stop":[]}}` files behind.
- `--engines` with duplicates rendered files twice; `--engines=` with no value meant all engines and is now refused.

### Migration
None required. Existing installations are read as before; hook files and `.mcp.json` that an earlier `init` recorded as whole files are converted to entry ownership on the next `init` or `update`.

## [1.3.2] — 2026-10-14

### Fixed
- OpenCode 2.x: the Stop hook plugin failed to load ("Plugin must export a default definition"). The rendered `.opencode/plugins/harness-stop-hook.ts` now has one default export with `server()` for OpenCode 1.x and `setup()` for 2.x. See the decision `opencode-v1-v2-stop-hook-plugin`, folded into [lint-in-ci-and-pre-commit](docs/decisions/lint-in-ci-and-pre-commit.md) in 2.0.
- `lint:gitignore-harness` and `check` now require `.harness/`, where the Stop hook keeps its state; an unignored state file kept the worktree dirty. `check` also requires `.mcp.json`, like the linter.
- `package.json`: the `bin` path no longer starts with `./`. npm 11 drops such a `bin` entry at publish time, which would have shipped a package without its CLI.
- README: the `.gitignore` snippet now passes `check` and `lint` (it missed `.vaubaan/` and `.mcp.json`, and an inline comment made the `.harness/` line ineffective).

### Changed
- `init` reminds you that Codex runs the Stop hook only after the project is trusted and the hook approved (`/hooks`). Engine prerequisites are documented in the Stop hook handbook (removed in 2.0 with the hook itself).

### Migration
Run `npx @vaubaan/harness update .` to get the new OpenCode plugin, and add `.harness/` to `.gitignore`.

## [1.3.1] — 2026-10-14

### Changed
- Rewrite the README around adoption: why, quick start, how it works, agents, skills, linters, engine support, CI example.
- Drop the "CAH" acronym: docs, rendered personas, CLI help and package description now say "harness".

## [1.3.0] — 2026-10-14

### Changed
- Publish publicly as `@vaubaan/harness` on npmjs (with npm provenance) instead of `@sbw-vaubaan/harness` on GitHub Packages. Rendered Stop hooks now call `npx -y @vaubaan/harness stop-hook`. See [the decision](docs/decisions/public-npmjs-vaubaan-scope.md).
- Switch the whole harness to English: spec, ADRs, handbooks, rendered skills, agents and commands, doc templates and the generated `AGENTS.md`. See the decision (`english-canonical-language`).
- `lint:decision-schema` now expects `Context` / `Decision` / `Consequences` / `Rejected alternatives`, and `lint:quality-schema` expects `Mechanical checks` / `Project rules` / `Accepted deviations`. The French headings are still accepted.
- License changed from MIT to Apache-2.0.

### Migration
Installations made with `@sbw-vaubaan/harness` keep a Stop hook pointing to the old package: run `vaubaan-harness uninstall .` then `vaubaan-harness init .`, or edit the hook command by hand.

## [1.2.0] — 2026-10-13

### Added
- Add the optional `docs/quality/` pillar: a single required file `docs/quality/code-quality.md` holding the project's own code-quality rules in three sections (mechanical checks, project rules, accepted deviations). See the decision (`quality-optional-pillar`) and [the handbook](docs/handbook/quality-pillar.md).
- Add `lint:quality-schema` (14th linter): enforces the required file and its three sections once `docs/quality/` exists; silent when the directory is absent.
- Ship the `code-quality.md.tmpl` template.
- `clean-code-guardian` reads the quality file first, skips what tools already check and does not report accepted deviations; `doc-audit` checks the pillar's shape and boundaries; the `coding` persona reads it before coding.
- `AGENTS.md` lists `docs/quality/code-quality.md` in the project map when the file exists.

### Migration
None required. Projects without `docs/quality/` are unaffected.

## [1.1.1] — 2026-09-20

### Removed
- Retire the abandoned coding-agent-runner coupling: `check` and `lint:gitignore-harness` no longer require `.car/`.
- Remove the CAR turn-end journal from stop hooks, including `CAR_TURN_END_LOG` and the `/var/run/car/turn-end.log` fallback. Lint decisions and native engine continuations remain active.

### Documentation
- Describe explicit CLI/API installation, archive the unimplemented supervisor proposal, and retain CAR references only as historical context. See the retirement decision (`retire-coding-agent-runner-coupling`).

## [1.1.0] — 2026-09-20

### Added
- Add `update` for existing installations, including manifest v1–v5 migration to v6, dry-run JSON plans, durable private backups and rollback on write failure.
- Preserve engine and hook selections, project skills, overrides and shared configuration; detect edits using managed-file hashes and allow explicit ownership transfer with `--preserve`.
- Preserve custom Claude/Codex hooks and MCP settings, migrate managed legacy OpenCode MCP entries conservatively, and retain the published registry tarball as a deployment artifact.

### Migration
Run the selected package version's `update --dry-run --json`, then `update`. The command updates project artifacts without changing project dependency pins. See [the update handbook](docs/handbook/project-update.md).

## [1.0.1] — 2026-09-20

Release decision `release-safety-patch-1-0-1` (PR #51, validation and publication conditions), folded into github-actions-ci (`github-actions-ci`) in 2.0.

### Fixed
- Validate every managed path before installation or removal; reject traversal, absolute paths, unexpected locations and symbolic links before touching any file.
- Merge missing OpenCode MCP entries into existing configuration without replacing model, permissions or user servers. Manifest v5 tracks only entries added by the harness; re-init and uninstall preserve user changes and legacy v4 shared configuration.
- Preserve the current OpenCode persona when the stop hook injects a lint report; skip continuation when the session agent cannot be resolved.

### Tests and documentation
- Add behavior tests for path confinement, shared configuration ownership and generated OpenCode hook execution, plus migration from the actual 0.9.0 manifest.
- Record successful Codex 0.154.0 TOML-agent spawning and project MCP discovery in a trusted project; correct README commands and upgrade guidance.

### Migration
Re-run `init` with the desired engines and MCP options. Manifests v4 are upgraded to v5. Invalid or older manifests are rejected before mutation; inspect and back them up before manual migration. Older harness versions cannot manage v5 ownership metadata safely.

## [1.0.0] — 2026-09-20

Engine conformance release: every renderer now emits exactly what its engine's documentation says it reads, verified against the live CLIs (see `docs/research/2026-09-20-conformite-engines-verifiee.md` and ADR `engine-native-layouts-1-0`).

### Changed (breaking layout)
- **codex-cli** — skills render to `.agents/skills/<id>/SKILL.md` (the only repo directory Codex scans; `.codex/skills/` was never discovered); personas render as TOML `.codex/agents/<id>.toml` (`name`, `description`, `developer_instructions`); no command files (custom prompts are deprecated in favour of skills); `hooks.json` nests the Stop command under `hooks: [...]`
- **opencode** — skills render to `.opencode/skills/<id>/SKILL.md` (not `plugins/`, which only loads JS/TS modules) and are omitted when another rendered engine already exposes them (OpenCode also reads `.claude/skills/` and `.agents/skills/`); agents and commands use YAML frontmatter instead of TOML; MCP renders to `.opencode/opencode.json`; the stop hook is a real plugin module (`.opencode/plugins/harness-stop-hook.ts`, `session.idle`)
- **claude-code** — `CLAUDE.md` is now the `@AGENTS.md` import instead of a prose redirect, so the umbrella is actually loaded on every Claude Code version and provider
- Skill frontmatter emits `name:` (Agent Skills spec) instead of `id:`
- Personas no longer embed "Available skills" / "Available commands" lists nor references to the internal harness spec; `AGENTS.md` keeps a single compact "Doc-skills" list
- `lint:gitignore-harness` and `check` now require `.agents/` in `.gitignore`

### Added
- `init` removes files recorded by the previous manifest that are no longer rendered, so upgrading from 0.9.x leaves no orphans

### Migration
Add `.agents/` to `.gitignore`, then re-run `vaubaan-harness init`.

## [0.7.0] — 2026-06-13

### Changed
- `AGENTS.md` umbrella is now **method-first** — leads with "Méthode de travail" ("How we work": project map + doc-first principle) instead of listing agent personas; business context lives in `README.md` and `docs/` of the target repo

### Added
- Pre-release checklist in coding-workflow with README resync step

### Fixed
- `VERSION` export in `src/index.ts` corrected to `0.6.3` (was hardcoded to `0.6.1` — missed in v0.6.2 and v0.6.3 releases); version guard extended to cover this export (PR #48)

### Tests
- `runLinters` crash-recovery test — verifies a thrown linter error is wrapped in an error issue (PR #37)
- `runLinters` pillar-filter test — verifies `opts.pillar` excludes linters whose pillars don't match (PR #37)
- `renderCommand` unit tests — 5 cases covering unknown-engine throw, all-engines default, single-engine filter, recursive outDir creation, and warnings return (PR #39)
- `initCommand` and `writeFilesToTarget` unit tests — 5 cases covering unknown-engine throw, all-engines default, claude-code filter, stopHook flag, and recursive target-dir creation (PR #41)
- `util.ts` (linters) unit tests — 9 cases covering `findLineNumber` (string/regex/not-found), `listMarkdown` (missing-dir/excludes-README), `listAllMarkdown` (includes-README), `dirExists`, `fileExists`, `parseFrontmatter` (PR #43)
- `parseWithSchema` and `ParseError` unit tests — 6 cases covering valid parse, missing-field throw, ParseError.file/name, body trimming, no-frontmatter throw, and `parseFileWithSchema` disk read (PR #45)
- `uninstallCommand` unit tests — 5 cases covering no-manifest warning, file removal, already-missing warning, empty-dir pruning, and manifest deletion (PR #47)

## [0.6.3] — 2026-06-07

### Added
- `lint:spec-has-content` linter (warning) — flags when docs/spec/ has no markdown files (PR #27)

### Fixed
- `loadOverrides` now silently ignores a corrupt `disable.yaml` (previously threw — found by unit tests in PR #30)
- CLI `--version` flag now reports `0.6.2` (was hardcoded to `0.6.1` — missed in PR #14)

### Tests
- `loadOverrides` unit tests — 4 cases covering missing dir, empty overrides, disable.yaml load, corrupt disable.yaml graceful handling
- CLI version consistency test — `src/cli/version.test.ts` guards against `cli/index.ts` version drifting from `package.json`
- `lint:frontmatter-tracks` glob-path test coverage — 2 new cases for the `*`-glob branch of `trackedPathExists()`
- `test(mcp)`: resolveMcpIds error-path test

### Changed
- Merged duplicate `lint:tracks-drift` describe blocks in `linters.test.ts` into one (PR #19)
- Fixed dead code in `cross-links.ts`: `LINK_REGEX.lastIndex` reset moved from per-file to per-line (PR #19)

## [0.6.2] — 2026-06-06

### Added
- README Development section — local setup, test, lint, CI, PR guide (PR #6)
- Per-doc configurable `driftThreshold` frontmatter field for `lint:tracks-drift` (PR #8)
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) — runs typecheck, lint, test, build, and harness-lint on every PR and push to main (PR #9)

### Fixed
- README package name corrected from `@vaubaan/harness` to `@sbw-vaubaan/harness` (PR #4)

### Tests
- `lint:tracks-drift` now has 7 direct unit tests covering threshold boundary, glob accumulation, and directory scoping (PR #5)
- `checkCommand` unit tests — 11 cases covering README presence, required directories, and `.gitignore` entry validation including trailing-slash variant (PR #11)
- `manifest.ts` unit tests — 7 cases covering write/read round-trip, null return, zod version validation, and `stopHook` extras (PR #12)

## [0.6.1] — 2026-06-05

### Added
- Stop hook emits a JSONL turn-end event to `CAR_TURN_END_LOG` after every engine turn (`emitTurnEnd` in `src/cli/stop-hook.ts`, PR #3)
- `formatReportText` unit tests — 10 cases covering all output code paths (PR #1)
- ADR: supervisor harness design (`supervisor-harness-design`, withdrawn 2026-09-20 and folded into `retire-coding-agent-runner-coupling` in 2.0)

### Changed
- Replaced FIFO-based turn signalling with append-only JSONL log (`/var/run/car/turn-end.log`)

## [0.6.0] — 2026-06-01

### Changed
- Dropped stack-detect; refactored stop-hook to inject lint report directly into engine payload
- Stop hook now runs all 12 linters synchronously and injects the `formatReportText` summary

## Earlier

Versions prior to 0.6.0 are not documented here. See git log for details.

