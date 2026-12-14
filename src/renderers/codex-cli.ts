import { agentsSkillsRenderer } from "./agents-skills.js";

// Codex custom prompts are deprecated in favour of skills: no command file.
export const codexCliRenderer = agentsSkillsRenderer("codex-cli");
