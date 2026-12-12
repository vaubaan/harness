import { describe, expect, it } from "vitest";
import { parseCmd } from "./parser/cmd.js";
import { parseIntentFile } from "./parser/intent.js";
import { parseSkill } from "./parser/skill.js";
import type { PillarId } from "./pillars.js";
import { type Harness, RenderError, applyOverrides, render } from "./render.js";

const CORE: ReadonlySet<PillarId> = new Set<PillarId>(["readme", "spec"]);

function mkSkill(id: string, opts: { engines?: string[]; requires?: string[] } = {}) {
  const lines = ["---", `id: ${id}`, `description: ${id} skill.`];
  if (opts.engines) lines.push(`engines: [${opts.engines.join(", ")}]`);
  if (opts.requires) lines.push(`requires: [${opts.requires.join(", ")}]`);
  lines.push("---", "", `body of ${id}`);
  return parseSkill(`${id}.skill.md`, lines.join("\n"));
}

function mkCmd(id: string, invokesSkill: string) {
  return parseCmd(
    `${id}.cmd.md`,
    `---
id: ${id}
trigger: /${id}
invokes_skill: ${invokesSkill}
description: ${id} cmd.
---

cmd body
`,
  );
}

describe("render — multi-engine harness without personas or hooks", () => {
  const harness: Harness = {
    skills: [
      mkSkill("harn-doc-audit"),
      mkSkill("harn-decision-record-writer"),
      mkSkill("harn-handbook-writer"),
    ],
    cmds: [
      mkCmd("harn-doc-audit", "harn-doc-audit"),
      mkCmd("harn-decision", "harn-decision-record-writer"),
      mkCmd("harn-handbook", "harn-handbook-writer"),
    ],
  };

  it("claude-code: emits AGENTS.md umbrella + CLAUDE.md + skills + commands under .claude/", () => {
    const out = render({ harness, engines: ["claude-code"] });
    const paths = out.files.map((f) => f.path).sort();
    expect(paths).toEqual([
      ".claude/commands/harn-decision.md",
      ".claude/commands/harn-doc-audit.md",
      ".claude/commands/harn-handbook.md",
      ".claude/skills/harn-decision-record-writer/SKILL.md",
      ".claude/skills/harn-doc-audit/SKILL.md",
      ".claude/skills/harn-handbook-writer/SKILL.md",
      "AGENTS.md",
      "CLAUDE.md",
    ]);
  });

  it("never emits a persona, an engine hook or an MCP file", () => {
    const out = render({ harness, engines: ["claude-code", "codex-cli", "opencode"] });
    const paths = out.files.map((f) => f.path);
    expect(paths.some((p) => p.includes("/agents/"))).toBe(false);
    expect(paths).not.toContain(".claude/settings.json");
    expect(paths).not.toContain(".codex/hooks.json");
    expect(paths.some((p) => p.startsWith(".opencode/plugins/"))).toBe(false);
    expect(paths).not.toContain(".mcp.json");
    expect(paths).not.toContain(".codex/config.toml");
    expect(paths).not.toContain(".opencode/opencode.json");
  });

  it("multi-engine: claude-code + codex-cli emit under each engine folder + 1 umbrella + claude stub", () => {
    const out = render({ harness, engines: ["claude-code", "codex-cli"] });
    const paths = out.files.map((f) => f.path).sort();
    expect(paths).toContain(".claude/skills/harn-doc-audit/SKILL.md");
    expect(paths).toContain(".agents/skills/harn-doc-audit/SKILL.md");
    expect(paths).toContain("AGENTS.md");
    expect(paths).toContain("CLAUDE.md");
    // AGENTS.md is emitted exactly once
    expect(paths.filter((p) => p === "AGENTS.md")).toHaveLength(1);
  });

  it("codex-only install: no CLAUDE.md stub and no command files", () => {
    const out = render({ harness, engines: ["codex-cli"] });
    const paths = out.files.map((f) => f.path);
    expect(paths).not.toContain("CLAUDE.md");
    expect(paths).toContain("AGENTS.md");
    expect(paths.some((p) => p.includes("/commands/"))).toBe(false);
  });

  it("AGENTS.md umbrella carries the work method, the checks and the skills", () => {
    const out = render({ harness, engines: ["claude-code"] });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    expect(umbrella).toMatch(/^# How we work/);
    expect(umbrella).toMatch(/## Project map/);
    expect(umbrella).toMatch(/## Doc-first/);
    expect(umbrella).toMatch(/## Checks/);
    expect(umbrella).toMatch(/npx @vaubaan\/harness lint/);
    expect(umbrella).toMatch(/## Skills\n\n- `harn-doc-audit` \(`\/harn-doc-audit`\)/);
    expect(umbrella).toMatch(/harn-decision-record-writer/);
    expect(umbrella).not.toMatch(/persona/i);
    expect(umbrella).not.toMatch(/Stop hook/);
  });

  it("lists every trigger of a skill invoked by several commands, in command order", () => {
    const out = render({
      harness: {
        skills: [mkSkill("harn-spec-writer")],
        cmds: [mkCmd("harn-spec", "harn-spec-writer"), mkCmd("glossary", "harn-spec-writer")],
      },
      engines: ["claude-code"],
    });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    expect(umbrella).toContain(
      "- `harn-spec-writer` (`/harn-spec`, `/glossary`) — harn-spec-writer skill.",
    );
  });

  it("throws RenderError when engines list is empty", () => {
    expect(() => render({ harness, engines: [] })).toThrow(RenderError);
  });

  it("codex-cli renders skills requiring multi-step with degradation warning", () => {
    const h: Harness = {
      skills: [mkSkill("harn-doc-audit", { requires: ["multi-step"] }), mkSkill("simple")],
      cmds: [mkCmd("harn-doc-audit", "harn-doc-audit"), mkCmd("simple", "simple")],
    };
    const out = render({ harness: h, engines: ["codex-cli"] });
    const skillPaths = out.files.filter((f) => f.path.includes("/skills/")).map((f) => f.path);
    expect(skillPaths.sort()).toEqual([
      ".agents/skills/harn-doc-audit/SKILL.md",
      ".agents/skills/simple/SKILL.md",
    ]);
    expect(out.warnings.some((w) => w.includes("multi-step") && w.includes("degradation"))).toBe(
      true,
    );
  });

  it("drops a command whose skill was skipped on that engine", () => {
    const h: Harness = {
      skills: [mkSkill("only-claude", { engines: ["claude-code"] })],
      cmds: [mkCmd("only-claude", "only-claude")],
    };
    const out = render({ harness: h, engines: ["opencode"] });
    const paths = out.files.map((f) => f.path);
    expect(paths).toEqual(["AGENTS.md"]);
    expect(out.warnings.join(" ")).toMatch(/excluded from engine "opencode"/);
  });

  it("antigravity alone renders .agents/skills/ and no command file", () => {
    const out = render({ harness, engines: ["antigravity"] });
    const paths = out.files.map((f) => f.path);
    expect(paths).toContain(".agents/skills/harn-doc-audit/SKILL.md");
    expect(paths).not.toContain("CLAUDE.md");
    expect(paths.some((p) => p.includes("/commands/"))).toBe(false);
  });

  it("codex-cli + antigravity share one copy of each skill under .agents/skills/", () => {
    const both = render({ harness, engines: ["codex-cli", "antigravity"] });
    const paths = both.files.map((f) => f.path);
    expect(paths.filter((p) => p === ".agents/skills/harn-doc-audit/SKILL.md")).toHaveLength(1);
    expect(both.files).toEqual(render({ harness, engines: ["codex-cli"] }).files);
  });

  it("opencode drops its own skill copy when another rendered engine already exposes it", () => {
    const out = render({ harness, engines: ["opencode", "claude-code"] });
    const paths = out.files.map((f) => f.path);
    expect(paths).toContain(".claude/skills/harn-doc-audit/SKILL.md");
    expect(paths.some((p) => p.startsWith(".opencode/skills/"))).toBe(false);
    expect(paths).toContain(".opencode/commands/harn-doc-audit.md");
  });

  it("CLAUDE.md is an @AGENTS.md import", () => {
    const out = render({ harness, engines: ["claude-code"] });
    expect(out.files.find((f) => f.path === "CLAUDE.md")?.content).toBe("@AGENTS.md\n");
  });

  it("opencode alone emits its skills and commands under .opencode/", () => {
    const out = render({ harness, engines: ["opencode"] });
    const skillPaths = out.files.filter((f) => f.path.includes("/skills/")).map((f) => f.path);
    expect(skillPaths.sort()).toEqual([
      ".opencode/skills/harn-decision-record-writer/SKILL.md",
      ".opencode/skills/harn-doc-audit/SKILL.md",
      ".opencode/skills/harn-handbook-writer/SKILL.md",
    ]);
    expect(out.files.map((f) => f.path)).toContain(".opencode/commands/harn-decision.md");
  });
});

describe("applyOverrides", () => {
  it("disables a skill by id", () => {
    const h: Harness = {
      skills: [mkSkill("a"), mkSkill("b")],
      cmds: [mkCmd("a", "a"), mkCmd("b", "b")],
    };
    const out = applyOverrides(h, { disable: ["b"] });
    expect(out.skills.map((s) => s.meta.id)).toEqual(["a"]);
    expect(out.cmds.map((c) => c.meta.id)).toEqual(["a"]);
  });

  it("overrides a skill with same id (override wins)", () => {
    const h: Harness = {
      skills: [mkSkill("a", { engines: ["claude-code"] })],
      cmds: [],
    };
    const override = mkSkill("a", { engines: ["opencode"] });
    const out = applyOverrides(h, { add: { skills: [override] } });
    expect(out.skills).toHaveLength(1);
    expect(out.skills[0]?.meta.engines).toEqual(["opencode"]);
  });

  it("adds new skill that doesn't exist in stock", () => {
    const h: Harness = { skills: [], cmds: [] };
    const newSkill = mkSkill("new-one");
    const out = applyOverrides(h, { add: { skills: [newSkill] } });
    expect(out.skills.map((s) => s.meta.id)).toEqual(["new-one"]);
  });
});

describe("render with projectSkills", () => {
  const harness: Harness = {
    skills: [mkSkill("stock-skill")],
    cmds: [],
  };

  it("project skills are rendered alongside stock skills", () => {
    const projectSkill = mkSkill("project-guide");
    const out = render({ harness, engines: ["claude-code"], projectSkills: [projectSkill] });
    const skillPaths = out.files
      .filter((f) => f.path.includes("/skills/"))
      .map((f) => f.path)
      .sort();
    expect(skillPaths).toEqual([
      ".claude/skills/project-guide/SKILL.md",
      ".claude/skills/stock-skill/SKILL.md",
    ]);
  });

  it("project skill with same id as stock replaces stock", () => {
    const projectOverride = mkSkill("stock-skill", { engines: ["opencode"] });
    const out = render({ harness, engines: ["opencode"], projectSkills: [projectOverride] });
    const skillPaths = out.files.filter((f) => f.path.includes("/skills/")).map((f) => f.path);
    expect(skillPaths).toEqual([".opencode/skills/stock-skill/SKILL.md"]);
  });

  it("overrides can disable a project skill", () => {
    const projectSkill = mkSkill("project-guide");
    const out = render({
      harness,
      engines: ["claude-code"],
      projectSkills: [projectSkill],
      overrides: { disable: ["project-guide"] },
    });
    const skillPaths = out.files.filter((f) => f.path.includes("/skills/")).map((f) => f.path);
    expect(skillPaths).toEqual([".claude/skills/stock-skill/SKILL.md"]);
  });

  it("umbrella mentions project skills in 'Project map' when present", () => {
    const out = render({ harness, engines: ["claude-code"], projectSkills: [mkSkill("my-guide")] });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md");
    expect(umbrella?.content).toMatch(/docs\/skills\/\*\.skill\.md/);
  });

  it("umbrella omits project skills line when no project skills", () => {
    const out = render({ harness, engines: ["claude-code"] });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md");
    expect(umbrella?.content).not.toMatch(/docs\/skills\//);
  });

  it("umbrella mentions the quality pillar only when the project has one", () => {
    const withQuality = render({
      harness,
      engines: ["claude-code"],
      activePillars: new Set<PillarId>(["readme", "spec", "quality"]),
    });
    expect(withQuality.files.find((f) => f.path === "AGENTS.md")?.content).toMatch(
      /docs\/quality\/code-quality\.md/,
    );
    const without = render({ harness, engines: ["claude-code"], activePillars: CORE });
    expect(without.files.find((f) => f.path === "AGENTS.md")?.content).not.toMatch(/docs\/quality/);
  });
});

describe("render with intent files", () => {
  const harness: Harness = { skills: [mkSkill("stock-skill")], cmds: [] };
  const mkIntentFile = (file: string, fm: string, body: string) => ({
    path: `docs/intents/${file}`,
    file,
    ...parseIntentFile(
      `docs/intents/${file}`,
      `---\n${fm}spec: ../spec/s.md\nlast_reviewed: 2026-11-09\n---\n\n${body}`,
    ),
  });
  const keep = mkIntentFile(
    "keep.md",
    "title: Keep the docs honest\nstatus: implemented\nactors: [maintainer, coding-agent]\n",
    "# Keep the docs honest\n\n## Lint\n\n### Check shape\n\nanchors: a.ts\n\n## Rewrite\n\nstatus: proposed\nacceptance:\n- x\n",
  );
  const harnessIt = mkIntentFile(
    "harness.md",
    "title: Harness a project\nstatus: implemented\nactors: [maintainer]\n",
    "# Harness a project\n\n## Render\n\nanchors: a.ts\n",
  );

  it("renders the index sorted by file name, one line per node with its effective status", () => {
    const out = render({ harness, engines: ["codex-cli"], intentFiles: [keep, harnessIt] });
    const index = out.files.find((f) => f.path === "docs/intents/README.md");
    expect(index?.content).toBe(`# Intents

User intents of this project, anchored to the code. Generated by \`@vaubaan/harness\` from \`docs/intents/*.md\`: edit the intents, not this file, then run \`npx @vaubaan/harness update .\`.

- [Harness a project](./harness.md) — implemented · maintainer
  - Render — implemented
- [Keep the docs honest](./keep.md) — implemented · maintainer, coding-agent
  - Lint — implemented
    - Check shape — implemented
  - Rewrite — proposed
`);
  });

  it("lists the pillar in the umbrella map, after the quality line", () => {
    const out = render({
      harness,
      engines: ["codex-cli"],
      intentFiles: [keep],
      activePillars: new Set<PillarId>(["readme", "spec", "quality", "intents"]),
    });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    const line =
      "- `docs/intents/<intent>.md` — user intents, one tree per level-1 intent, anchored to the code. `docs/intents/README.md` is the generated index.";
    expect(umbrella).toContain(`code.\n${line}\n`);
    expect(umbrella.indexOf(line)).toBeGreaterThan(
      umbrella.indexOf("docs/quality/code-quality.md"),
    );
  });

  // Codex has no command file: the rule names the skill to load, never an alias it lacks.
  const intentRule =
    "- Visible change of behavior → a `proposed` intent first (`harn-intent-writer`), never the code first.";

  it("names the skill before its command when a rendered engine has command files", () => {
    const withWriter: Harness = {
      skills: [mkSkill("harn-intent-writer")],
      cmds: [mkCmd("harn-intent", "harn-intent-writer")],
    };
    const out = render({
      harness: withWriter,
      engines: ["claude-code", "antigravity"],
      intentFiles: [keep],
    });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    expect(umbrella).toContain(
      "- Visible change of behavior → a `proposed` intent first (`harn-intent-writer`, `/harn-intent <verb + object>`), never the code first.",
    );
  });

  it("opens the doc-first rules with the intent rule when the project has intent files", () => {
    const out = render({ harness, engines: ["codex-cli"], intentFiles: [keep] });
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    expect(umbrella).toContain(
      `not after the fact.\n\n${intentRule}\n- Missing spec for a subsystem you touch`,
    );
  });

  it("renders no index, no map line and no intent rule while the pillar is inactive", () => {
    const out = render({ harness, engines: ["codex-cli"], activePillars: CORE });
    expect(out.files.map((f) => f.path)).not.toContain("docs/intents/README.md");
    const umbrella = out.files.find((f) => f.path === "AGENTS.md")?.content ?? "";
    expect(umbrella).not.toMatch(/docs\/intents/);
    expect(umbrella).not.toContain(intentRule);
  });

  it("renders an index that says how to write the first intent when the pillar is active and empty", () => {
    const out = render({
      harness,
      engines: ["codex-cli"],
      intentFiles: [],
      activePillars: new Set<PillarId>(["readme", "spec", "intents"]),
    });
    const index = out.files.find((f) => f.path === "docs/intents/README.md")?.content ?? "";
    expect(index).toMatch(/No intent yet\. `\/harn-intent <verb \+ object>`/);
    expect(out.files.find((f) => f.path === "AGENTS.md")?.content).toContain(intentRule);
  });
});
