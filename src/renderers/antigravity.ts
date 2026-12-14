import { agentsSkillsRenderer } from "./agents-skills.js";

// Antigravity CLI (`agy`) makes each skill a `/<skill id>` command itself
// (docs/research/2026-12-12-antigravity-cli.md).
export const antigravityRenderer = agentsSkillsRenderer("antigravity");
