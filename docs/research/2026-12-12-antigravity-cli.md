# Antigravity CLI (`agy`) — what it reads (12 December 2026)

Input for the `antigravity` engine
([harness-a-project](../intents/harness-a-project.md#render-the-harness-for-antigravity-cli)).
agy is **not installed** on the machine that wrote this note: each line
comes from the official documentation (pages carry no date and no CLI
version; the site shows App v2.40.0) or from a field report of a project
running agy 1.5.28 on harness 3.0.1. Nothing here was run by us.

## Where agy reads what

| Artifact | Path (workspace) | Source | Status |
|---|---|---|---|
| Instructions | `AGENTS.md` or `GEMINI.md`, in the working folder and every parent up to the repository root; no frontmatter, always on; cumulative, no precedence stated | [rules](https://antigravity.google/docs/rules/) | Doc + field report |
| Skills | `.agents/skills/<id>/SKILL.md` (legacy `.agent/skills/` still read); YAML `name` (optional, defaults to the folder) and `description` (required) | [skills](https://antigravity.google/docs/skills/) | Doc + field report |
| Skill loading | Names and descriptions every turn; the body loads when the agent judges it relevant; body capped at 24,000 bytes, descriptions share a 20,000-token budget | [skills](https://antigravity.google/docs/skills/) | Doc |
| Skill as command | "In the CLI, each skill is automatically converted into a slash command": `/<skill-name>`, the skill id, not a harness alias | [skills](https://antigravity.google/docs/skills/) | Doc; not observed |
| Command files | None: no folder for custom commands, the skill is the command | [skills](https://antigravity.google/docs/skills/), [CLI](https://antigravity.google/docs/cli) | Doc |
| Rules | `.agents/rules/*.md` (top level only), YAML `trigger: always_on \| model_decision \| glob \| manual`; `.agents/rules.json` (`inherits`, `entries` with `exclude` / `include_only`); the CLI ignores `manual` | [rules](https://antigravity.google/docs/rules/) | Doc |
| Hooks | `.agents/hooks.json`; events `SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`; a Stop hook returning `decision: "continue"` re-enters the loop | [hooks](https://antigravity.google/docs/hooks/) | Doc; trust gate not documented |
| Plugins | `.agents/plugins/<name>/` | [plugins](https://antigravity.google/docs/cli/plugins) | Doc |
| `.claude/` | Not listed by any page | — | Not read, as far as the docs say |

Not found in the official pages: `skills.json`, and the alternative folder
names `_agents/`, `_agent/` the field report quotes from agy's built-in
guide. Unverified, left out.

## Consequences for the render

- agy reads exactly `AGENTS.md` and `.agents/skills/<id>/SKILL.md`, the
  same layout as Codex: an `antigravity` renderer emits the Codex skill
  files and no command file. With both engines, one copy serves both.
- The harness aliases (`/harn-intent`, …) exist only as command files.
  Under agy (as under Codex) the trigger is the skill id
  (`/harn-intent-writer`): `AGENTS.md` must name it.
- Skill bodies are already engine-neutral; their `.claude/` mentions are
  lists of every generated folder or migration notes for Claude Code.

## Verdict on rules and hooks

- **`.agents/rules/*.md`: not adopted.** A rule there is read by agy
  alone; the same rule in `AGENTS.md` is read by every engine. The
  umbrella is already trimmed to the active pillars
  ([pillars-on-demand](../decisions/pillars-on-demand.md)), so
  `model_decision` loading would save little, and it would split one
  context into per-engine copies.
- **`.agents/hooks.json`: not adopted.** The harness installs no engine
  hook ([lint-in-ci-and-pre-commit](../decisions/lint-in-ci-and-pre-commit.md)):
  agy's `Stop` + `continue` is the re-injection loop that decision
  removed, and its trust gate is undocumented. A project that wants one
  writes it itself; the file is outside the render.

Re-open either verdict on evidence of a need the umbrella or the
pre-commit hook cannot meet.
