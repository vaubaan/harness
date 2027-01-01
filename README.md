# @vaubaan/harness

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/hero-light.svg">
  <img alt="Project context as code. A context database for your project, kept in the repo, rendered for your coding agents, linted in CI." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/hero.svg" width="100%">
</picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@vaubaan/harness"><img src="https://img.shields.io/npm/v/@vaubaan/harness" alt="npm"></a>
  <a href="https://github.com/vaubaan/harness/actions/workflows/ci.yml"><img src="https://github.com/vaubaan/harness/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License: Apache-2.0"></a>
</p>

```bash
npx -y @vaubaan/harness init . --engines=claude-code
```

A few Markdown files hold what the code cannot say and point to the code and configs for everything else. The harness renders them into the native layout of Claude Code, Codex, OpenCode or Antigravity CLI, and lints them so context and code never drift apart.

- **One context, every engine.** Thirteen skills: one per pillar, an audit, a drift detector, a review canvas, a self-improvement loop, and two about the harness itself. Written once for Claude Code, Codex, OpenCode and Antigravity CLI.
- **As much context as the project needs, no more.** A project that starts needs a README. Every other pillar is added the day it helps, with one command, and costs nothing until then: no check, no skill, no line of context.
- **Pointers that stay true.** Handbooks, test plans and intents declare the files they describe. When that code moves and the doc does not, the linter says so.
- **Checks with zero tokens.** Twenty-one mechanical linters run in CI and in your pre-commit hook. No engine hook, no injected turn, no loop. The agent sees a failed command and fixes it.
- **A view to review it.** `vaubaan-harness view` draws the whole context on one offline canvas. `/harn-canvas` keeps it live while you talk to the agent or comment a card, and nothing is committed until you say so. `/harn-improve` turns the patches reviews keep asking for into rules.

**Contents**

1. [Two personas, one codebase, two databases](#two-personas-one-codebase-two-databases)
2. [What it looks like](#what-it-looks-like)
3. [Quick start](#quick-start)
4. [Set up](#set-up): [start from scratch](#start-from-scratch) · [adopt an existing project](#adopt-it-on-an-existing-project) · [add a pillar](#add-a-pillar) · [update the harness](#update-the-harness) · [back out](#back-out)
5. [How it works](#how-it-works)
6. [Day to day](#day-to-day): specify a change [without](#specify-a-change-without-a-ticketing-tool) or [from a ticket](#specify-a-change-from-a-ticket) · [deliver](#deliver-a-change) · [reassure yourself](#reassure-yourself) · [compact the docs](#compact-the-docs) · [fix or refactor](#fix-a-bug-refactor) · [decide](#take-a-structural-decision) · [come back](#come-back-to-a-project) · [change the workflow](#change-the-workflow)
7. [For your agent](#for-your-agent): [reading order](#before-any-task-the-reading-order) · [decision tree](#the-decision-tree) · [what the user says, what the agent does](#what-the-user-says-what-the-agent-does) · [refusals](#the-refusals-the-agent-holds) · [end of task](#at-the-end-of-a-task-always)
8. [What is included](#what-is-included): [skills](#skills) · [linters](#linters) · [engines](#engines)
9. [Commands](#commands) · [Configuration](#configuration)
10. [FAQ](#faq) · [Where this is going](#where-this-is-going)
11. [Documentation](#documentation) · [Contributing](#contributing) · [License](#license)

---

## Two personas, one codebase, two databases

You and your coding agents share a codebase. It holds two databases.

The **code database** is `src/`, the tests, the configs: what the machine runs. The **meta database** is `docs/`: what the code cannot say, kept in a small fixed set of Markdown files that point to the code for everything else. Both personas read and write both. You decide, validate and merge; the agent writes docs and code with judgment; the harness is the schema of the meta database, its integrity constraints and its views.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/two-databases-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/two-databases-light.svg">
  <img alt="You and your coding agents share one repository that holds a code database and a meta database; the harness is the schema, the constraints and the views of the meta database." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/two-databases.svg" width="100%">
</picture>
</p>

Each pillar stores one kind of information the code cannot carry, and links to the code or config that carries the rest. Nothing is written twice: if a paragraph could be deleted without losing anything that is not in the files it points to, it does not belong in the doc.

| Pillar            | What the doc says (the code cannot)                                                                                  | What it points to in the repo                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `README.md`       | What this is, how to run it.                                                                                         | `package.json` scripts, the quick start.                                                                   |
| `docs/spec/`      | What we want, for whom, what we refuse to do. Vocabulary. Tech-agnostic.                                             | The modules and entry points that realize each requirement. A requirement with no pointer is a todo or dead. |
| `docs/decisions/` | The structural choices in force: why, and what was rejected.                                                         | The config files and commits that embody the decision: `tsconfig.json`, `ci.yml`, a sha.                  |
| `docs/handbook/`  | The map: where to look, the invariants the code assumes, the gotchas.                                                | The files it describes, declared in `tracks:`. A map, not a retelling.                                     |
| `docs/tests/`     | Test scope, stack, conventions, known gaps. Never the covered scenarios.                                              | The test files: their titles say what is covered. A spec with no test is a known gap.                      |
| `docs/workflow/`  | What lives outside the repo: approvals, protections, secrets, languages.                                             | `ci.yml`, build scripts, pre-commit hook.                                                                  |
| `docs/quality/`   | The code rules this team holds, and the deviations it accepts.                                                       | The linter and formatter configs that enforce the mechanical part.                                         |
| `docs/skills/`    | Domain know-how the agent should load.                                                                               | Whatever the skill needs.                                                                                  |
| `docs/intents/`   | What the user wants, at every scale, as one tree of intents anchored to the code. An OKR tree the repo keeps true.   | Each terminal intent's `anchors:`; `requires:` / `creates:` name the spec vocabulary.               |
| `docs/profiles/`  | Who the project serves: each kind of user, what hurts them, what they hope for, and the evidence behind it.          | The intents: their `actors:` are profiles, `relieves:` / `delivers:` name the pain or gain they serve. A generated index shows the fit. |

**Only the README is required.** `README.md` and `docs/spec/` are the core. Every other row is a pillar you add when the project needs it:

```bash
npx @vaubaan/harness add decisions   # or handbook, tests, workflow, quality, intents, profiles
```

A pillar is active when its folder exists. Inactive, it leaves no trace: its linters report nothing, its skill and command are not rendered, `AGENTS.md` holds no rule for it. You are never asked for a release workflow before you have a release. The agent is told which pillars are missing and proposes one when the work calls for it; you decide.

> [!IMPORTANT]
> **One rule.** The only working rule the harness imposes, written into `AGENTS.md` for every engine: **understand the context, fill the gaps, code, update the context, commit.**
>
> How your team organizes itself around that, branches, review, release, is yours. You write it in `docs/workflow/` and the agents follow it. The harness ships no roles, no agent personas, no phases, and no maturity level to reach.

## What it looks like

A harnessed project, here a small invoicing service. Everything under `docs/` is yours and committed; the rest is rendered by the harness and committed too.

```
acme-billing/
├── README.md
├── AGENTS.md                      # rendered: the one rule, the map, the checks
├── CLAUDE.md                      # rendered: @AGENTS.md
├── .claude/                       # rendered: for Claude Code
│   ├── skills/
│   └── commands/
├── .agents/
│   └── skills/                    # rendered: for Codex and Antigravity CLI
├── .opencode/                     # rendered: for OpenCode
│   ├── skills/
│   └── commands/
├── .harness-manifest.json         # rendered: what the harness owns
└── docs/
    ├── spec/
    │   └── invoicing.md
    ├── decisions/
    │   └── postgres-over-sqlite.md
    ├── handbook/
    │   └── invoice-pipeline.md
    ├── tests/
    │   ├── integration-tests.md
    │   └── e2e-tests.md
    ├── workflow/
    │   └── coding-workflow.md
    ├── quality/
    │   └── code-quality.md
    ├── intents/
    │   ├── send-an-invoice.md
    │   └── README.md              # rendered: the intent tree
    └── skills/
        └── tax-rules.skill.md
```

Each file says what the code cannot, and points to the code for the rest. This is a project that has been running for a while: on its first day it had `README.md` and nothing under `docs/`, and each folder was added when it was needed.

<details>
<summary><code>docs/spec/invoicing.md</code>: intent and vocabulary, no technology, each requirement realized by something.</summary>

```markdown
---
status: draft
---
# Invoicing — spec

## 0. Vocabulary
- **Invoice**: a frozen statement of amounts due, never edited after issue.
- **Draft**: an invoice before issue; the only editable state.

## 1. Vision
1. A draft becomes an invoice in one irreversible step. → `src/invoicing/issue.ts`
2. An issued invoice can be voided, never deleted. → `src/invoicing/void.ts`

## 2. Out of scope
- Payment collection. Another subsystem.

## N. Open questions
- Multi-currency: not before a customer asks.
```
</details>

<details>
<summary><code>docs/decisions/postgres-over-sqlite.md</code>: one structural decision in force, about 40 lines: the why and the rejected options. When you change your mind, a new file replaces it; git holds the rest.</summary>

```markdown
# Postgres over SQLite for the invoice store

## Context
Invoices must survive concurrent issue from two workers.

## Decision
One Postgres database. Embodied by `docker-compose.yml` (service `db`)
and `src/db/client.ts`. Introduced in commit `4f1c2ab`.

## Consequences
Local setup needs Docker. Migrations live in `db/migrations/`.

## Rejected alternatives
### SQLite
Where it started; its single-writer lock lost a write under two workers.
```
</details>

<details>
<summary><code>docs/handbook/invoice-pipeline.md</code>: the map, declared with <code>tracks:</code> so the linter notices when the code moves.</summary>

```markdown
---
tracks:
  - src/invoicing/**/*.ts
  - db/migrations/*.sql
last_reviewed: 2026-10-22
---
# Invoice pipeline

Entry point: `src/invoicing/issue.ts#issueInvoice`. It freezes the
draft, writes the row, emits `invoice.issued`.

Invariant the code assumes: a draft is only ever edited by its owner;
enforced in `src/invoicing/guards.ts#assertOwner`, not in the database.

Gotcha: `void.ts` keeps the row and flips `status`; reports must filter
on it (`src/reports/monthly.ts`).
```
</details>

<details>
<summary><code>docs/tests/integration-tests.md</code>: scope, stack, conventions and known gaps. The covered scenarios are the test titles, never copied here.</summary>

```markdown
---
tracks: [vitest.config.ts, tests/integration/fixtures/*.ts]
---
## Scope
Invoicing modules against a throwaway Postgres; no browser (→ e2e-tests.md).
## Conventions
One database per worker (`fixtures/db.ts`); never share a draft across tests.
## Known gaps
- ⚠️ Two workers issuing the same draft (spec invoicing §3) — not tested yet.
```
</details>

<details>
<summary><code>docs/workflow/coding-workflow.md</code>: what lives outside the repo, and pointers to what lives in it.</summary>

```markdown
---
tracks: [.github/workflows/*.yml, package.json, .husky/pre-commit]
---
## CI pipeline
`ci.yml`: typecheck, test, `vaubaan-harness lint`. Required to merge.
## PR process
Trunk-based, squash merge, one approval; branch protection set in GitHub.
## Release
Tag `v*` triggers `publish.yml`. Secrets live in the GitHub environment `prod`.
## Languages
Docs and code in English. Domain vocabulary in spec §0, French-speaking team.
```
</details>

<details>
<summary><code>docs/quality/code-quality.md</code>: the rules a tool cannot check, and the deviations you accept.</summary>

```markdown
## Mechanical checks
biome (`biome.json`), tsc strict (`tsconfig.json`).
## Project rules
No business logic in route handlers; it lives in `src/invoicing/`.
## Accepted deviations
`any` allowed in `src/legacy/csv-import.ts` until it is rewritten.
```
</details>

<details>
<summary><code>docs/skills/tax-rules.skill.md</code>: know-how the agent loads, rendered like the built-in skills.</summary>

```markdown
---
id: tax-rules
description: How VAT rates are chosen and where they live.
---
Rates are in `config/vat.json`, keyed by country. Never hardcode a rate;
add a key and a fixture in `tests/fixtures/vat/`.
```
</details>

## Quick start

Requires Node.js 20 or later. Pick the engines you actually use.

**1. Render the harness into your project.**

```bash
npx -y @vaubaan/harness init . --engines=claude-code
# or: --engines=claude-code,codex-cli,opencode,antigravity
```

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/terminal-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/terminal-light.svg">
  <img alt="Terminal: init renders 20 files; lint reports a drift warning on a handbook and names the skill that fixes it; CI passes." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/terminal.svg" width="100%">
</picture>
</p>

This writes, for each engine:

```
AGENTS.md                 # how to work in this project (all engines)
CLAUDE.md                 # imports AGENTS.md (Claude Code)
.claude/                  # skills, commands (Claude Code)
.agents/skills/           # skills (Codex, Antigravity CLI)
.opencode/                # skills, commands (OpenCode)
.harness-manifest.json    # what was written, for update/uninstall
```

**2. Commit all of it**, generated files included ([why](#faq)). Only two paths are gitignored:

```gitignore
.harness-overrides/   # your local, disposable overrides
.vaubaan/             # skill reports
```

**3. Wire the linter where it blocks.**

```bash
npm i -D @vaubaan/harness
npx husky init && echo "npx vaubaan-harness lint" > .husky/pre-commit
```

```yaml
# .github/workflows/docs.yml
name: docs
on: [push, pull_request]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npx vaubaan-harness lint
```

**4. Open your agent and let it fill the gaps.**

```
/harn-doc-audit      # what is missing or stale
/harn-spec           # write the spec of a subsystem, guided
/harn-decision       # turn an implicit choice into an ADR
/harn-intent <what>  # a proposed intent with acceptance criteria, before the code
```

> [!NOTE]
> Already have a hand-written `AGENTS.md` or `CLAUDE.md`? `init` never overwrites a file it did not write. See [adopting it on an existing project](#adopting-it-on-an-existing-project).

## Set up

Four situations that happen once per project. The quick start above is the shortest path; this is what each path looks like in full, with what the harness checks and what you see at the end.

<a name="start-from-scratch"></a>
<details>
<summary><strong>Start from scratch</strong></summary>

**When.** No code yet. The docs precede the code, and that is where they are cheapest.

**What you say.** `init`, then `/harn-readme` and `/harn-spec`. Nothing else is asked of you on day one.

**What happens.**

1. `init` renders seven skills and `AGENTS.md`. The lint passes with a README alone; it warns that there is no spec yet.
2. `/harn-spec` in greenfield mode: three questions to start, then one section at a time. The Vocabulary first: it will constrain the intents.
3. The rest comes when the project calls for it, one pillar at a time: `add intents` before the first feature you want specified before it is coded, `add decisions` the day you pick a database, `add workflow` when CI exists, `add tests` with the second kind of test. The agent proposes each one at the moment it would help; see [add a pillar](#add-a-pillar).

**What the harness checks.** That the README exists. Then, for each pillar you added, its own contract and nothing more.

**What you see at the end.** A repo whose docs grew at the pace of the code, with no placeholder written to satisfy a linter.

</details>

<a name="adopt-it-on-an-existing-project"></a>
<details>
<summary><strong>Adopt it on an existing project</strong></summary>

**When.** A repo with code, perhaps a hand-written `CLAUDE.md`, no structured docs.

**What you say.**

```bash
npx -y @vaubaan/harness init . --engines=claude-code
```

then `/harn-doc-audit`.

**What happens.**

1. `init` renders the engine files without touching anything it did not write. A hand-written `AGENTS.md` or `CLAUDE.md` stops it with a list: move the content into `docs/`, or keep the file as yours with `--preserve AGENTS.md`. It never merges a configuration file and never touches `.claude/settings.json`, `.codex/hooks.json` or any MCP configuration. You commit everything, and wire the lint in pre-commit and CI.
2. `/harn-spec` by extraction from the code: the agent proposes, you correct.
3. Add the pillars the project is ready for, in useful order: `add workflow`, then `/harn-workflow` from `.github/workflows/`; `add handbook`, then `/harn-handbook` for the modules with traps; `add decisions`, then `/harn-decision` for the implicit choices the `git log` betrays.
4. `add intents`, then `/harn-intent` with no argument, in mature mode: the agent reads routes, commands and handlers, proposes a hierarchy, one terminal intent at a time with its anchors. One sub-domain first, to stabilize the vocabulary.
5. `/harn-doc-audit` says what is missing or stale in the pillars you activated. It never reports a pillar you did not add.

**What the harness checks.** From the first commit: the shape of the pillars present, the gitignore, the freshness of the render. Pillars that are absent report nothing.

**What you see at the end.** A `docs/` that says what the code does not, and agents that start from the same place. Count half a day for a medium project, in several short sessions. `npx @vaubaan/harness uninstall .` backs out anytime and leaves your own files in place.

</details>

<a name="add-a-pillar"></a>
<details>
<summary><strong>Add a pillar</strong></summary>

**When.** The project has outgrown its docs: a decision nobody will remember, a trap you explained twice, a first release, user research worth keeping. Or the agent says "this would go into a `decisions` pillar, which this project does not have yet".

**What you say.**

```bash
npx @vaubaan/harness add decisions
```

or "add the decisions pillar" to the agent.

**What happens.** `add` creates the folder, writes the pillar's starter files without overwriting anything, and re-renders: the pillar's skill, its slash command and its lines of `AGENTS.md` appear. It ends with the next step, the skill that fills the starter files.

| Pillar      | Add it when                                                                 | Starter files                          | Brings                      |
| ----------- | --------------------------------------------------------------------------- | -------------------------------------- | --------------------------- |
| `decisions` | A choice is costly to reverse, or someone asks "why is it done this way?"    | `README.md`, the index                 | `/harn-decision`                 |
| `handbook`  | An invariant or a trap took several files to learn                           | `README.md`, the index                 | `/harn-handbook`, `/harn-drift`       |
| `tests`     | A second kind of test, a shared fixture, a known gap                         | `integration-tests.md`, `e2e-tests.md` | `/harn-test-plan`, `/harn-drift`      |
| `workflow`  | CI, a second contributor, a release                                          | `coding-workflow.md`                   | `/harn-workflow`, `/harn-drift`       |
| `quality`   | The same review remark comes back                                            | `code-quality.md`                      | a line in `AGENTS.md`       |
| `intents`   | You want a change specified before it is coded, and a backlog the repo keeps | the generated index                    | `/harn-intent`, `/harn-drift`         |
| `profiles`  | You know, or want to find out, who the product is for and what hurts them    | the generated index                    | profiles in `harn-intent-writer` |

**What the harness checks.** Once added, the pillar's contract: `add tests` leaves two files with placeholders, and the lint fails on them until `/harn-test-plan` has filled them. That is the point of adding it. An empty pillar folder fails the lint too: git would not record it.

**What you see at the end.** One more folder under `docs/`, one more skill, and a project map in `AGENTS.md` that says so. To remove a pillar, delete its folder and run `update .`.

</details>

<a name="update-the-harness"></a>
<details>
<summary><strong>Update the harness</strong></summary>

**When.** A new version is published.

**What you say.** `/harn-upgrade`, or by hand:

```bash
npm i -D @vaubaan/harness@latest && npx vaubaan-harness update .
```

**What happens.** The `harn-upgrade` skill pins the version wherever your project pins it, previews the update, resolves what it reports, applies it, then applies the migration notes of every version you cross: what a version asks of your own files, which no command can do for you. `update` itself re-renders the engine files and the manifest, leaves untouched the generated files you modified by hand (it refuses to overwrite them: delete and rerun if you want the new version), and tells you to commit.

**What the harness checks.** `generated-fresh`: the committed render is the one of the installed version.

**What you see at the end.** A commit of generated files, and the harness changelog for what changed. Known traps: a prettier pre-commit that reformats the generated files (add them to `.prettierignore`); a pnpm `minimumReleaseAge` that refuses a version published less than 24 hours ago.

</details>

<a name="back-out"></a>
<details>
<summary><strong>Back out</strong></summary>

**When.** You stop using the harness, or you want to start over from a clean render.

**What you say.**

```bash
npx @vaubaan/harness uninstall .
```

**What happens.** `uninstall` removes exactly what `init` and `update` wrote, as recorded in `.harness-manifest.json`: `AGENTS.md`, `CLAUDE.md`, the engine folders, the intents index, the manifest itself. Your `docs/`, your own skills, settings and hooks are left in place. A generated file you had modified is preserved and listed.

**What the harness checks.** Nothing afterwards: without the harness there is no linter. Your context stays in `docs/`, readable by anyone.

**What you see at the end.** A repo with its docs and without the render. `init` brings it back in one command.

</details>

## How it works

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/how-it-works-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/how-it-works-light.svg">
  <img alt="docs/ is rendered into AGENTS.md and the engine folders; agents read it and write code and docs; the linter runs in pre-commit and CI and fails when context and code disagree." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/how-it-works.svg" width="100%">
</picture>
</p>

1. **Your docs are the context.** A small, fixed layout under `docs/`. Every file has a template and a writer skill, so you rarely start from a blank page.
2. **One pivot format, rendered per engine.** Skills and commands land where Claude Code, Codex, OpenCode and Antigravity CLI look for them. `AGENTS.md` is the shared entry point; `CLAUDE.md` just imports it.
3. **Linters keep context and code in sync.** They run before each commit and on every pull request. The semantic part, contradictions, stale prose, missing pieces, is a skill the agent runs: `/harn-doc-audit`.

In database terms:

| Database notion       | In the meta database                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema                | The pillars below: one per kind of information. A rule goes to the spec, a why to a decision, a how to a handbook.                                     |
| Foreign keys          | `tracks:`, `anchors:`, `spec:`, the "realized by" arrows. They point into the code database, and the linter refuses one that does not resolve.         |
| Integrity constraints | Twenty-one linters: shape, pointers, vocabulary, freshness. Run on every commit and pull request, at zero token cost.                                  |
| Materialized views    | What `update .` renders: `AGENTS.md`, the skills per engine, the intents and profiles indexes. Committed, never edited by hand, refreshed from their source. And what `view` derives on demand, never committed: the context graph and its canvas. |
| Transactions          | `/harn-intent <verb + object>`: a typed write that adds a `proposed` intent with its acceptance criteria and leaves the base consistent.                     |
| Join table            | The intents pillar: the one table that joins both databases, to the code through `anchors:` and to the spec vocabulary through `requires:` / `creates:`. |

## Day to day

Eleven things you will do with a harnessed project, again and again. Each one is a conversation with your agent, not a form: the slash command is the moment the conversation lands in the repo. Every section follows the same grid: when, what you say, what happens, what the harness checks, what you see at the end.

One word first. In the intents pillar, every heading is an **intent**: what the user wants, verb + object, at every level. The file is the level-1 intent, its headings are sub-intents. An intent with no sub-intent is **terminal**: it carries the fields. Terminal and `proposed`, it is decided and not delivered, the backlog item; terminal and `implemented`, it is delivered and points to its code.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/intent-tree-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/intent-tree-light.svg">
  <img alt="An intent file is a tree: level-1 intent, sub-intents, terminal intents with anchors or acceptance criteria. Read it as an OKR tree whose progress is computed from the repo." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/intent-tree.svg" width="100%">
</picture>
</p>

<a name="specify-a-change-without-a-ticketing-tool"></a>
<details>
<summary><strong>Specify a change, without a ticketing tool</strong></summary>

**When.** A change visible to the user is decided, and the repo is the only source of truth.

**What you say.** You describe what you want, the agent asks its questions, you converge. Then `go`, or directly:

```
/harn-intent the customer receives the invoice by email
```

**What happens.**

1. The agent opens `docs/intents/README.md`, the rendered index, and finds the level-1 intent this belongs to. None fits: it creates a file.
2. It checks that every word of the new intent is in the Vocabulary section of the spec. A word is missing: it stops and offers `/harn-spec` to define it first.
3. It writes the `proposed` intent with two to five observable acceptance criteria, then runs `update .` so the index follows.
4. It shows you the intent. You correct, you validate. Not one line of code.

**What the harness checks.** The shape of the intent, words known to the spec, a `spec:` link that resolves, a fresh index. Zero tokens.

**What you see at the end.** Ten lines of Markdown in a commit or pull request, and one `— proposed` line in the index. This is the persistent todo: if the session stops here, the next agent knows exactly what to deliver.

```markdown
### Email the invoice

status: proposed
requires: invoice
acceptance:
- the customer receives a PDF within a minute of issue
- a bounced address is visible on the invoice
- no email is sent for a draft
```

</details>

<a name="specify-a-change-from-a-ticket"></a>
<details>
<summary><strong>Specify a change, from a ticket</strong></summary>

**When.** The team plans in a board such as GitHub Projects. The issue carries the work: priority, sprint, discussion. The intent carries the contract: acceptance, vocabulary, anchors.

**What you say.** Planning ends in an issue, as today, with draft criteria in its body. Later, when the work is picked up:

```
/harn-intent #123
```

**What happens.**

1. The agent reads the issue with `gh`, finds the level-1 intent, copies and cleans the criteria, checks the vocabulary.
2. It writes the `proposed` intent citing the issue. Today the reference lives in the pull request; an optional `issue:` field on the intent is proposed in [vaubaan/harness#12](https://github.com/vaubaan/harness/pull/12).
3. It comments the issue with the path of the intent: "contract: `docs/intents/<file>.md#<heading>`". From here the intent is the source of truth for the criteria.

**What the harness checks.** The same as above. The ticket reference will only be checked in form: `#123`, `owner/repo#123` or a URL.

**What you see at the end.** An issue on the board that points to an intent in the repo, and an intent that points to the issue. The delivery pull request says `Closes #123` and closes both.

Write the rule in your `docs/workflow/coding-workflow.md`: intents are born in the board, the intent is written when the work is picked up, the pull request closes the issue and delivers the intent. Your agents read it in `AGENTS.md`.

</details>

<a name="deliver-a-change"></a>
<details>
<summary><strong>Deliver a change</strong></summary>

**When.** A `proposed` intent exists and you start the code.

**What you say.** `deliver "Email the invoice"`, or `go on #123`.

**What happens.**

1. The agent reads the intent, the spec section it cites, the handbook of the module. That is its whole brief.
2. It codes, and writes tests whose titles restate the acceptance criteria, one for one.
3. In the same pull request the intent turns `implemented`: it adds `anchors:` to the code and the tests, removes `acceptance:`, sets `last_reviewed`.
4. If the "how" changed, `/harn-handbook`. If a structural choice slipped into the diff, `/harn-decision`. Then `update .`.

**What the harness checks.** The anchors exist, the index is fresh, the docs that `tracks:` the touched code are not older than it. Pre-commit, then CI.

**What you see at the end.** A pull request with the code, the tests, and the diff of the intent: three lines of criteria replaced by three paths. The tests carry the criteria from now on. The intent never goes back to `proposed`: a later change is a sibling `proposed` intent.

</details>

<a name="reassure-yourself"></a>
<details>
<summary><strong>Reassure yourself</strong></summary>

**When.** Before a release, after a large pull request, or when you feel the docs and the code have drifted. Three levels, from free to costly.

**What you say.** `state of things, change nothing`

**What happens.**

1. **Mechanical, zero tokens.** `npx @vaubaan/harness lint`. Shape, pointers, drift, freshness of the render. Green means the structure is sound.
2. **Code ↔ doc drift.** `/harn-drift`. For each doc that declares code, the agent reads the code and judges whether the doc still tells the truth. Hard and soft drift, listed.
3. **Completeness.** `/harn-doc-audit`. Pillar by pillar: in place, missing, stale. It also spots implicit decisions in the `git log` that have no ADR. Report in `.vaubaan/reports/doc-audit.md`, gitignored.
4. **Where we stand.** The intents index. `proposed` intents are what remains; `deprecated` ones leave at the next release.

**What the harness checks.** Level 1 entirely. Levels 2 and 3 are judgment: the harness ships the skill and the report format, the agent does the work.

**What you see at the end.** A report, no change. Each item names the skill that fixes it. You choose what to treat, and in which order.

</details>

<a name="review-the-docs-on-a-canvas"></a>
<details>
<summary><strong>Review the docs on a canvas</strong></summary>

**When.** You want to read the context as a whole, or change several docs while seeing what each change touches: before a release, after a large pull request, when a new teammate joins.

**What you say.** `/harn-canvas`, then you talk as usual: `the handbook of the CLI is wrong about…`, `add an intent for…`. Or you comment cards in the page and click **Hand over to the agent**.

**What happens.**

1. `vaubaan-harness review start` copies `docs/` and `README.md` aside, serves the view on your machine behind a token, and prints its URL.
2. The page is a map of the context: one card per document, grouped by pillar, the links between documents drawn. A click on a card gathers its neighbours around it: what it cites, what cites it, the code it tracks, the words it uses, the linters that check it.
3. Each edit the agent makes appears within a second, with **Before / Now / Differences** and the lint issues the change added or removed.
4. A comment lands in its thread; the agent applies it with the writer rules of the pillar and answers with the file and line it changed, or with a question. A comment on a linter or a shipped skill becomes an upstream issue draft, never an edit of a generated file.
5. At the end you choose: `review keep` leaves the changes in place, uncommitted; `review discard` restores `docs/` and `README.md` byte for byte, untracked drafts included.

**What the harness checks.** The same linters, live, on every change. The server listens on your machine only and writes nothing in `docs/`.

**What you see at the end.** A diff of docs you watched being written, and nothing committed. Without a session, `npx @vaubaan/harness view` writes the same map as one offline page, `.vaubaan/view/index.html`.

</details>

<a name="teach-the-harness-from-your-reviews"></a>
<details>
<summary><strong>Teach the harness from your reviews</strong></summary>

**When.** Reviews keep asking for the same small patches: a changelog line, a test cleanup, a word the spec does not define. Every few weeks, or after a release.

**What you say.** `/harn-improve`

**What happens.**

1. The agent fetches the recent pull requests with your platform's CLI, then runs `vaubaan-harness lessons collect`: review comments, commits pushed after a review, fix-up commits, the threads of past review sessions and, only if you enabled it, your conversations with the agent. One line per piece of evidence, secrets masked.
2. It groups the patches that came back at least twice and proposes, for each, the rule that would have prevented it and where it goes: `docs/quality/`, the workflow, a handbook, a test plan, a skill of yours. A rule that already exists but is not followed is reported as such.
3. You accept, edit or reject each one. Accepted rules are written with the pillar's writer rules; rejected ones are kept so they do not come back. A rule that holds for every project becomes an issue draft for the harness, never an edit of a shipped skill.

**What the harness checks.** Nothing new: the rules land in pillars the linters already watch.

**What you see at the end.** A few lines added to your docs, each with the patches that justified it. The next run tells you whether the patch came back anyway.

</details>

<a name="compact-the-docs"></a>
<details>
<summary><strong>Compact the docs</strong></summary>

**When.** Pillars repeat each other, contradict each other, or a file has grown past what an agent reads well. The content test: if a paragraph can go without losing anything that is not in the files it points to, it should go.

**What you say.** `compact the docs: list the contradictions first, then we rewrite pillar by pillar`

**What happens.**

1. `/harn-doc-audit` in contradiction mode: where the spec and a handbook disagree, where an ADR is contradicted by a config, where two handbooks describe the same code.
2. For each pillar, its writer rewrites with the content test: the rule stays in the spec, the why in the ADR, the how in the handbook, the rest is a pointer. One pull request per pillar, so the review stays readable.
3. `/harn-drift` at the end, to check the rewrite lost no rule in force.

**What the harness checks.** That every pointer still resolves and the cross-links hold. It does not judge loss of meaning: that is your review.

**What you see at the end.** Shorter files that each say one thing, and red diffs you read with care: the only rule is that no rule in force disappears.

A dedicated `/compact` is decided and not shipped: it is a `proposed` intent, "Rewrite a context that has grown contradictions", under *Keep the docs honest*. Until then the recipe above is manual.

</details>

<a name="fix-a-bug-refactor"></a>
<details>
<summary><strong>Fix a bug, refactor</strong></summary>

**When.** The visible behavior does not change. No intent: you code.

**What you say.** `fix the rounding on credit notes`, or `move src/invoicing/ to packages/billing/`.

**What happens.**

1. The agent reads the handbook of the module before touching it: invariants and traps are there.
2. It codes, adds a regression test.
3. If an invariant or a trap changed: `/harn-handbook`. If files moved: it updates the `tracks:` and `anchors:` that cited them, or the lint fails.

**What the harness checks.** That every declared path still exists after the move, and that the handbook is not older than the code it tracks.

**What you see at the end.** A code pull request, and sometimes one line of handbook or intent updated. Nothing else.

</details>

<a name="take-a-structural-decision"></a>
<details>
<summary><strong>Take a structural decision</strong></summary>

**When.** A choice is costly to reverse, a real alternative was weighed, and it will outlive the ticket. Database, framework, package layout, CI policy.

**What you say.** `we move from SQLite to Postgres`, or after the fact, `/harn-decision` on a diff that holds an implicit choice.

**What happens.**

1. The agent applies the admission test. It fails: the agent says so and puts the justification in the handbook or the spec instead.
2. It writes `docs/decisions/<slug>.md`: context, decision, consequences, rejected alternatives. About forty lines, and the files that embody the decision.
3. Then, and only then, the code. When you change your mind, a new ADR replaces this one; git keeps the history.

**What the harness checks.** The four sections, no `tracks:` on an ADR, and that the ADR is referenced somewhere, otherwise it is orphaned.

**What you see at the end.** A file you can reread in a year to know why, and what else was considered.

</details>

<a name="come-back-to-a-project"></a>
<details>
<summary><strong>Come back to a project</strong></summary>

**When.** You, a new agent, or a colleague, after weeks. The goal: in ten minutes, know what the product does, where the work stands, what drifted.

**What you say.** `give me the tour and tell me what is left`

**What happens.**

1. The agent reads `AGENTS.md`: the map and the rule.
2. The intents index: what the user does, where in the code, and the `proposed` intents as the remaining work.
3. The ADRs: the choices in force.
4. `/harn-drift` if the last `last_reviewed` is old.

**What the harness checks.** Nothing beyond the usual. Its work here was done before: everything is in the repo, no external tool and no token needed to resume.

**What you see at the end.** A summary in three parts: what it does, what is left, what moved. You pick up the conversation where it stopped.

</details>

<a name="change-the-workflow"></a>
<details>
<summary><strong>Change the workflow</strong></summary>

**When.** A new CI job, a move to trunk-based, an automated release, a team rule such as "intents are born in GitHub Projects".

**What you say.** `/harn-workflow`, after changing `.github/workflows/`, or to write a team rule.

**What happens.** The agent reads the workflows, the scripts, the pre-commit hook, and updates `docs/workflow/coding-workflow.md`: what triggers what, what lives outside the repo (protections, secrets, approvals), the release. It is the one pillar where the team describes its own organization; the harness imposes none.

**What the harness checks.** That the file `tracks:` the workflows and is not older than them.

**What you see at the end.** A procedure the agent follows to the letter next time, instead of guessing.

</details>

## For your agent

How a coding agent should react to what the user asks, in a harnessed project. It does not replace `docs/workflow/`, which says how the team organizes itself, nor the skills, which say how to write each pillar. It says which reflex to trigger, and when to trigger none.

Your agent does not need this page: the `harn-guide` skill, rendered into every project, carries the same reflexes, plus the signs that the project is ready for a pillar it does not have yet. A step below that names a pillar the project has not added is skipped, or the agent proposes the pillar.

<a name="before-any-task-the-reading-order"></a>
<details>
<summary><strong>Before any task: the reading order</strong></summary>

1. `AGENTS.md`: the rule, the map, the checks.
2. `docs/intents/README.md`: what the product does, where in the code, what is `proposed`.
3. The intent and the spec section the request touches.
4. The handbook of the module before opening the code: the invariants and traps are there.
5. `docs/workflow/coding-workflow.md` before committing, branching or opening a pull request.

Never:

- Edit `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`, `.opencode/`, `.harness-manifest.json` or `docs/intents/README.md` by hand. Their source is in `docs/` or `.harness-overrides/`; then `update .`.
- Invent a vocabulary word. The spec defines the words; a missing word goes into the spec first.
- Disable a linter to get a commit through. The message names the skill that fixes it.
- Commit when the project's workflow does not say so. The skills write files; the commit follows the team's procedure.

</details>

<a name="the-decision-tree"></a>
<details>
<summary><strong>The decision tree</strong></summary>

The first question is always the same: does the behavior visible to the user change?

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/agent-decision-tree-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/agent-decision-tree-light.svg">
  <img alt="Decision tree: a question is answered from the docs; a visible change starts with a proposed intent and spec vocabulary; a costly choice starts with an ADR; every path ends with update, lint and the team workflow." src="https://raw.githubusercontent.com/vaubaan/harness/main/.github/readme/agent-decision-tree.svg" width="100%">
</picture>
</p>

</details>

<a name="what-the-user-says-what-the-agent-does"></a>
<details>
<summary><strong>What the user says, what the agent does</strong></summary>

| The user says                                               | Reflex                                                                                                                                                                                                  | Never                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| "I want the user to be able to…", "add a feature"           | Talk until you converge, then `/harn-intent`. Show the intent, wait for validation, and only then code.                                                                                                      | Open the code first. Write the intent after the code "to document".                                                        |
| "Go", after a planning discussion                           | Summarize the decisions in a short list and land them: `/harn-intent` for behavior, `/harn-decision` for a structural choice. Then code.                                                                          | Treat the conversation as the spec. It dies with the session.                                                              |
| "Take issue #123"                                           | Read the issue with `gh`. `/harn-intent` citing the issue. Comment the issue with the path of the intent. The pull request says `Closes #123`.                                                                | Copy the issue's criteria into the code without the intent. Keep two diverging versions of the criteria.                   |
| "Deliver the intent X"                                      | Read the intent, its spec section, the handbook. Code. Tests titled after the criteria. Intent → `implemented` with `anchors:`, `acceptance:` removed, `last_reviewed` set. `update .`.                 | Deliver without touching the intent. Leave `acceptance:` on a delivered intent. Move an intent back to `proposed`.           |
| "Fix this bug"                                              | Read the handbook of the module. Code, regression test. If an invariant or a trap changed, `/harn-handbook`.                                                                                                 | Open an intent: the expected behavior does not change. Fix without a test.                                                 |
| "Refactor", "rename", "move"                                | Code. Update every `tracks:` and `anchors:` that cited the old paths. `/harn-handbook` if the map changed.                                                                                                   | Let the lint fail on dead paths. Open an intent.                                                                            |
| "We move to Postgres", "we change framework"                | Admission test. If it passes: `/harn-decision` before the code, with the files that embody the choice. Then the code, then `/harn-handbook` and `/harn-workflow` if CI changes.                                       | Make the change and leave the why in a commit message. Write an ADR for a choice reversible in one pull request.            |
| "Why is it done this way?"                                  | Look for the ADR, the handbook, the spec. Answer by citing. If none answers and it is structural: say so, offer `/harn-decision`.                                                                            | Invent a plausible justification. Write the ADR before the user confirms the reason.                                       |
| "Is it fine?", "reassure me", "where do we stand?"          | Read-only mode: `lint`, then `/harn-drift`, then `/harn-doc-audit`, then the intents index. Report in three parts: healthy, drifted, missing. Each item names the skill that fixes it.                              | Fix things on the way. The user asked for a state, not changes.                                                            |
| "Compact the docs", "clean up", "too long"                  | `/harn-doc-audit` to list the contradictions first. Then one pillar at a time, with the pillar's writer and the content test. One pull request per pillar. `/harn-drift` at the end.                               | Delete a rule in force because it looks redundant. Rewrite everything in one pull request.                                  |
| "Document this"                                             | Pick the pillar by nature: a rule → spec; a why → ADR; where and how, traps → handbook; test scope → test plan; team procedure → workflow; what the user wants → intent. A pointer over a retelling.    | Write into `AGENTS.md` or `CLAUDE.md`. Create `docs/notes.md`. Paraphrase the code.                                         |
| "Change AGENTS.md / CLAUDE.md"                              | Explain they are rendered. Find the source: `docs/`, a project skill in `docs/skills/`, or `.harness-overrides/` for a local trial. `update .`, commit the render.                                       | Edit the file: `generated-fresh` fails on the next commit.                                                                  |
| "The lint fails"                                            | Read the message: it names the file and the skill. Fix the cause. If it is drift, reread the code and update the doc, not only the date.                                                                | Touch `last_reviewed` without rereading. Disable the linter. Reformat a generated file.                                     |
| "Release", "tag"                                            | Follow `docs/workflow/coding-workflow.md` § Release, to the letter. Changelog, version, tag, verification. A snag in the procedure goes back into the file the same day.                                 | Improvise the order of steps. Skip verifying the publication.                                                              |
| "Update the harness"                                        | `/harn-upgrade`: pin the version, preview, `update .`, apply the migration notes of every version crossed, lint, commit the generated files. Report the preserved files that will not be refreshed.   | Overwrite a file the user had modified. Skip a version's migration notes.                                                  |
| "Who is this for?", "here is our user research"             | `add profiles` if the human agrees, then `harn-intent-writer` writes the profile from the research. Each intent then names the pain it relieves.                                                             | Invent a persona. Copy interview notes into the repo.                                                                      |
| "Give me the tour"                                          | `AGENTS.md`, the intents index, the ADRs, then `/harn-drift` if `last_reviewed` is old. Summarize: what it does, what is left (`proposed`), what moved.                                                        | Read all the code to retell it. The docs exist to avoid that.                                                              |
| "Show me the docs", "let's review the context together"     | `/harn-canvas`: a review session. Give the URL, apply what the user says or comments with the pillar's writer rules, answer each thread with the file and line changed. End with keep or discard, as the user chooses. | Commit during the session. Edit a generated file or a shipped skill because a comment points at it. |
| "Reviews keep asking for the same thing"                    | `/harn-improve`: collect the patch events, propose one rule per recurring patch with its evidence and its pillar; write only what the user accepts. | Write a rule from one occurrence. Enable conversation histories without the user. |

</details>

<a name="the-refusals-the-agent-holds"></a>
<details>
<summary><strong>The refusals the agent holds</strong></summary>

Five cases where the agent says no, explains, and offers the path. They are the only ones.

- **Coding before the intent.** "This change is visible to the user. I write the `proposed` intent with its criteria first, you validate, then I code." If the user insists, it is their call: say so, do it, and write the intent in the same pull request.
- **Inventing a word.** "The word *email* is not in the spec Vocabulary. I add it to the spec with `/harn-spec` before using it in the intent." No synonym, no plural.
- **Editing a generated file.** "`AGENTS.md` is rendered from `docs/`. I change the source and rerun `update .`." Same for the intents index.
- **Coding without a spec.** "The subsystem I touch has no spec. I stop and report the gap." It is the rule of `AGENTS.md`: missing spec, do not code, report the gap.
- **Adding a pillar unasked.** "This decision would go into a `decisions` pillar, which this project does not have. Shall I add it?" The agent proposes once, at the moment the work shows the need; it never creates the folder itself.

</details>

<a name="at-the-end-of-a-task-always"></a>
<details>
<summary><strong>At the end of a task, always</strong></summary>

1. The docs touched by the change are current: intent, handbook, test plan, workflow. No more.
2. `npx @vaubaan/harness update .` if an intent, a project skill or an override changed.
3. `npx @vaubaan/harness lint`. Green, or fix with the named skill.
4. Commit and open the pull request as `docs/workflow/coding-workflow.md` says, never as habit says.
5. Report in three lines: what was done, what was verified, what is left or was set aside and why.

Warning sign: if finishing requires touching a generated file, disabling a linter or inventing a word, stop. A step was skipped upstream.

</details>

## What is included

### Skills

**13 skills**, twelve slash commands. A skill is rendered into your project while a pillar it serves is active; seven are always there. A doc-skill never says *when* your team does something. It says *how* to write or check one pillar.

| Command            | Skill                    | Rendered with                      | What it does                                                                                   |
| ------------------ | ------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| —                  | `harn-guide`           | always                             | How to work in a harnessed project: reading order, which skill for which request, what to refuse, and when to propose a pillar the project does not have yet. |
| `/harn-upgrade` | `harn-upgrade`        | always                             | Moves the project to a newer harness version, with the migration notes of every version crossed. |
| `/harn-doc-audit`       | `harn-doc-audit`              | always                             | Audits completeness and freshness of the active pillars.                                       |
| `/harn-spec`            | `harn-spec-writer`            | always                             | Writes a tech-agnostic spec, progressively: three questions to start, one section at a time after. |
| `/harn-readme`          | `harn-readme-writer`          | always                             | Keeps the README in sync with the code.                                                        |
| `/harn-canvas`          | `harn-canvas-review`          | always                             | Opens the live view of the context; you talk or comment cards, the agent changes the docs and answers in the thread. Ends with keep or discard, never a commit. |
| `/harn-improve`         | `harn-self-improve`           | always                             | Finds the patches reviews keep asking for and proposes the rule that prevents each, with its evidence, in the right pillar. |
| `/harn-decision`        | `harn-decision-record-writer` | `decisions`                        | Writes an ADR, spotting implicit decisions in your diff.                                       |
| `/harn-handbook`        | `harn-handbook-writer`        | `handbook`                         | Documents how a feature is actually implemented.                                               |
| `/harn-test-plan`       | `harn-test-plan-writer`       | `tests`                            | Keeps integration and e2e test plans up to date.                                               |
| `/harn-workflow`        | `harn-workflow-writer`        | `workflow`                         | Documents CI, environments, PR process, branches, release, languages.                          |
| `/harn-drift`           | `harn-drift-detector`         | `handbook`, `tests`, `workflow` or `intents` | Finds where docs no longer match the code.                                           |
| `/harn-intent`          | `harn-intent-writer`          | `intents` or `profiles`            | `/harn-intent <verb + object>` proposes an intent with its acceptance criteria before any code; with no argument, maps or extends the intent tree: three questions on a greenfield scope, extraction from the code on a mature one. Writes the user profiles and names, on each intent, the pain it relieves. |

### Linters

**21 linters**, fast enough to run on every commit. A linter of a pillar you have not added reports nothing.

<details>
<summary>See the list</summary>

| Linter                               | Checks                                                              |
| ------------------------------------ | ------------------------------------------------------------------- |
| `readme-presence`, `readme-sections` | `README.md` exists and has a title and a quick start.               |
| `doc-layout`, `cardinal-files`       | No pillar folder is empty; an active pillar has its required files. |
| `spec-has-content`, `spec-tech-agnostic` | A warning while there is no spec; specs don't name frameworks or vendors. |
| `decision-schema`                    | Each ADR has its four sections.                                     |
| `adr-no-tracks`, `orphan-decisions`  | ADRs carry no `tracks:` and are referenced somewhere.               |
| `frontmatter-tracks`, `tracks-drift` | Tracked paths exist; docs aren't older than the code they track.    |
| `cross-links`                        | Links between docs resolve.                                         |
| `gitignore-harness`                  | Overrides and reports are ignored; generated files are not.         |
| `generated-fresh`                    | Committed generated files match the current render.                 |
| `quality-schema`                     | `docs/quality/code-quality.md` has its sections, if you use it.     |
| `intent-schema`, `intent-anchors`, `intent-vocabulary`, `intent-graph` | `docs/intents/`: node grammar, anchors exist, entities are spec vocabulary, nothing requires what nothing creates. |
| `profile-schema`, `intent-profiles`  | `docs/profiles/`: a profile names its pains and gains, a validated one has evidence; an intent's actors are profiles and what it relieves is one of their pains. |

</details>

### Engines

|                | Claude Code               | Codex                  | OpenCode         | Antigravity CLI         |
| -------------- | ------------------------- | ---------------------- | ---------------- | ----------------------- |
| `--engines=`   | `claude-code`             | `codex-cli`            | `opencode`       | `antigravity`           |
| Entry point    | `CLAUDE.md` → `AGENTS.md` | `AGENTS.md`            | `AGENTS.md`      | `AGENTS.md`             |
| Skills         | `.claude/skills/`         | `.agents/skills/`      | reuses the above | `.agents/skills/` (shared with Codex) |
| Slash commands | ✓                         | invoke skills by name  | ✓                | `/<skill id>`           |

You name your engines; nothing is rendered for a tool you don't use. Add one later with `init . --engines=...` again.

## Commands

| Command                               | What it does                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| `init <dir> --engines=<list>`         | Render the harness into a project. Re-run it to change engines.                              |
| `add <pillar> [dir]`                  | Activate a pillar: starter files, its skill, its command. Never overwrites a file.           |
| `update [dir]`                        | Re-render with the installed version, keeping your engines. `--dry-run --json` previews.     |
| `uninstall <dir>`                     | Remove what `init` wrote, leaving your own files in place.                                   |
| `lint`                                | Run the linters. `--format json`, `--pillar <name>`, `--only <ids>`.                         |
| `view [dir]`                          | Write the context graph (`.vaubaan/graph.json`) and its offline canvas (`.vaubaan/view/index.html`). |
| `review start \| next \| reply \| keep \| discard` | A review session: the canvas served locally and live, comments handed to the agent; `discard` restores `docs/` as it was. |
| `lessons collect [dir]`               | Extract the patch events `/harn-improve` turns into rules (`.vaubaan/lessons/events.json`).        |
| `merge-driver [dir]`                  | Optional. Let git merge the generated files of two branches without a conflict, in this clone only; `--remove` undoes it. |
| `check <dir>`                         | Quick layout check: the README and `.gitignore`.                                             |
| `render --engines=<list> --out <dir>` | Preview the render somewhere harmless.                                                       |

Run them with `npx @vaubaan/harness <command>`. Install the package in the project (`npm i -D @vaubaan/harness`) so CI, pre-commit and your teammates render with the same version.

## Configuration

<details>
<summary><b>Ignore paths in lint</b></summary>

`node_modules/` and `dist/` are ignored by default. Add more in `.harnessrc.json` (or `.harnessrc`, `.harnessrc.yaml`, `harness.config.js`, or a `"harness"` key in `package.json`):

```json
{
  "lint": {
    "ignore": ["vendor/**", "packages/legacy/**"]
  }
}
```

Patterns use [fast-glob](https://github.com/mrmlnc/fast-glob#pattern-syntax) syntax and add to the defaults.

</details>

<details>
<summary><b>Local overrides</b></summary>

Try a custom skill or command without forking, in a gitignored `.harness-overrides/` folder:

```
.harness-overrides/
  skills/      *.skill.md
  commands/    *.cmd.md
  disable.yaml           # disable: [harn-readme-writer, harn-workflow-writer]
```

Overrides are personal and disposable. Skills meant for the whole team go in `docs/skills/`, which is versioned. See [overrides loading](./docs/handbook/overrides-loading.md).

</details>

<details>
<summary><b>Lessons from your agent conversations</b></summary>

`/harn-improve` reads the history, your pull requests and the comments of past review sessions. Agent conversations are often where corrections happen, but they are private: they are read only if you list the source, and quoted one line at a time.

```json
{
  "lessons": {
    "sources": ["claude-code"],
    "threshold": 2
  }
}
```

</details>

<details>
<summary><b>Updating</b></summary>

```bash
npm i -D @vaubaan/harness@latest
npx @vaubaan/harness update . --dry-run --json   # preview
npx @vaubaan/harness update .                    # then commit the result
```

`update` keeps your engines and overrides. A generated file you edited by hand is reported instead of overwritten: move the change to `.harness-overrides/` or `docs/skills/`, or keep the file as yours with `--preserve <path>`. A backup is written outside the project before any change. Details: [updating a project](./docs/handbook/project-update.md).

</details>

## FAQ

**Does it phone home?** No. No telemetry, no daemon, no hook in your engine. It writes files and runs linters locally.

**Why commit the generated files?** So a clone has the whole context without installing the harness, and so the context survives a teammate who has never heard of it. `lint` fails when a committed file no longer matches the render, which is how it stays honest.

**Do I have to write all of this before I can code?** No. A README is enough to start, and the lint passes on it. The spec comes next; every other pillar waits until you add it. The harness never asks for a document about something your project does not have yet.

**How does the agent know when to suggest a pillar?** `AGENTS.md` names the pillars the project has not added, in one line, and the `harn-guide` skill holds the sign for each: a choice costly to reverse for `decisions`, a trap explained twice for `handbook`, a first release for `workflow`. The agent proposes once, when it sees the sign; you say yes or no.

**Are profiles the same as personas?** A profile is a kind of *user* your product serves, with pains and gains backed by research. The personas the harness does not ship are *agent roles* (reviewer, planner). Different things; hence the different word.

**Why no agents or personas?** Because how a team works is the team's decision. The harness imposes one rule, doc-first, and asks you to write the rest in `docs/workflow/`. A persona you like belongs in `docs/skills/`, versioned with your project.

**Why no engine hook?** A hook that re-injects a report at the end of every turn costs tokens you don't see, and every engine does it differently. A pre-commit hook and CI cost nothing and work the same everywhere.

**Can I write my docs in another language?** Prose, yes. The linters look for English section headings (`## Context`, `## Decision`…); French headings are also accepted. `/harn-workflow` records which languages you use for docs, code and domain.

**Does it work in a monorepo?** Run it at the repository root and use `lint.ignore` for sub-projects you don't want checked.

**Coming from 2.x?** Nothing breaks: your six pillars exist, so they stay active. `/harn-upgrade` walks through the rest; a pillar you kept only to satisfy the lint can now be deleted.

**Coming from 1.x?** `--with-mcp`, the Stop hook and the four personas are gone. Go to the last 2.x first: run `update .`, remove the old Stop hook entry from your engine settings if you had one (in 3.0 it fails instead of doing nothing), un-ignore the generated files, and commit. The [changelog](./CHANGELOG.md) has the full list.

**Is this tied to Vaubaan?** No. Vaubaan builds it and uses it on its own projects, including this one, which is harnessed by itself.

## Where this is going

Shipped: the context view and review sessions (`view`, `/harn-canvas`) and lessons from reviews (`/harn-improve`); pillars on demand (`add <pillar>`), the `docs/profiles/` pillar that says who the product serves and which intent relieves which pain, the `docs/intents/` pillar and its typed context transaction, `/harn-intent <verb + object>`, which writes an increment as a `proposed` intent before the code and passes it `implemented` when delivered. Read it as an OKR tree: intents are objectives, acceptance criteria are key results, anchors are the initiatives, and progress is the share of `implemented` intents, computed from the repo. Decided, not shipped yet: the other transactions (`/refactor`, `/fix`), pointer checks per section, a token budget per file, and `/compact` to rewrite a context that has grown contradictions. The [spec](./docs/spec/coding-agent-harness.md) and the [decisions](./docs/decisions/) say what exists today.

## Documentation

- [Spec](./docs/spec/coding-agent-harness.md), what the harness is and why
- [Decisions](./docs/decisions/), architecture choices and their alternatives
- [Handbook](./docs/handbook/), how each part works today
- [Test plans](./docs/tests/) and [workflow](./docs/workflow/coding-workflow.md)
- [Changelog](./CHANGELOG.md)

## Contributing

Issues and pull requests are welcome. Setup, conventions and the doc-first workflow are in [CONTRIBUTING.md](./CONTRIBUTING.md); security reports go through [SECURITY.md](./SECURITY.md).

```bash
git clone https://github.com/vaubaan/harness.git && cd harness
npm ci && npm run ci
```

## License

[Apache 2.0](./LICENSE), see [NOTICE](./NOTICE).
