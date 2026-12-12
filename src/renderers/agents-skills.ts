import type { Cmd } from "../parser/cmd.js";
import type { Skill } from "../parser/skill.js";
import type { Engine } from "../types.js";
import {
  type RenderResult,
  type Renderer,
  checkSkillCapabilities,
  frontmatterDataForSkill,
  isSkillEngineAllowed,
  yamlFrontmatter,
} from "./common.js";

// Codex and Antigravity CLI discover repo skills under `.agents/skills/` only, and
// both turn a skill into its own command: no command file. With both engines
// rendered, `render` keeps one copy per path (cf. ADR engine-native-layouts-1-0).
export const AGENTS_SKILLS_BASE = ".agents/skills";

export function agentsSkillsRenderer(engine: Engine): Renderer {
  return {
    engine,
    renderSkill(skill: Skill): RenderResult {
      if (!isSkillEngineAllowed(skill, engine)) {
        return {
          files: [],
          warnings: [`skill "${skill.meta.id}" excluded from engine "${engine}"`],
        };
      }
      const check = checkSkillCapabilities(skill, engine);
      if (check.blockingWarnings.length > 0) {
        return { files: [], warnings: check.blockingWarnings };
      }
      const content = `${yamlFrontmatter(frontmatterDataForSkill(skill))}\n${skill.body}\n`;
      return {
        files: [{ path: `${AGENTS_SKILLS_BASE}/${skill.meta.id}/SKILL.md`, content }],
        warnings: check.degradedWarnings,
      };
    },
    renderCmd(_cmd: Cmd): RenderResult {
      return { files: [], warnings: [] };
    },
  };
}
