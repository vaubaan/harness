export const ENGINES = ["claude-code", "codex-cli", "opencode", "antigravity"] as const;
export type Engine = (typeof ENGINES)[number];

export const ENGINE_ROOT_DIR: Record<Engine, string> = {
  "claude-code": ".claude",
  "codex-cli": ".codex",
  opencode: ".opencode",
  antigravity: ".agents",
};

export const CAPABILITIES = ["multi-step", "slash-command", "inline-exec"] as const;
export type Capability = (typeof CAPABILITIES)[number];

export interface RenderedFile {
  path: string;
  content: string;
}

export interface CapabilitiesMatrix {
  [engine: string]: ReadonlyArray<Capability>;
}

export const CAPABILITIES_MATRIX: Record<Engine, ReadonlyArray<Capability>> = {
  "claude-code": ["multi-step", "slash-command", "inline-exec"],
  "codex-cli": ["multi-step", "slash-command", "inline-exec"],
  opencode: ["multi-step", "slash-command", "inline-exec"],
  antigravity: ["multi-step", "slash-command", "inline-exec"],
};

export const DEGRADED_CAPABILITIES: Partial<Record<Engine, ReadonlyArray<Capability>>> = {
  "codex-cli": ["multi-step"],
  // Subagents are not documented for the CLI: unverified, so degraded.
  antigravity: ["multi-step"],
};

export function engineSupports(engine: Engine, capability: Capability): boolean {
  return CAPABILITIES_MATRIX[engine].includes(capability);
}
