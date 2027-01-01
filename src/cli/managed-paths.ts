import { lstatSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve, win32 } from "node:path";

const MANAGED_FILES = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  ".harness-manifest.json",
  // Indexes of the intents and profiles pillars, rendered while the pillar is active.
  "docs/intents/README.md",
  "docs/profiles/README.md",
  // Its 2.2 location, kept managed so `update` can remove it (see MOVED_PATHS).
  "docs/journeys/README.md",
]);

/**
 * Generated files whose path changed. A manifest entry at the old path
 * follows the file to its new path once the project moved it; while the
 * file still sits at the old path, `update` removes it there.
 */
/**
 * 3.0: every shipped skill and command id carries the `harn-` prefix, so a
 * project's own `/spec` or `spec-writer` never collides with the harness's.
 * A project skill, an override or a `disable.yaml` entry still naming an old
 * id no longer replaces or disables anything: `update` warns.
 */
export const RENAMED_IDS: ReadonlyMap<string, string> = new Map([
  ["canvas-review", "harn-canvas-review"],
  ["decision-record-writer", "harn-decision-record-writer"],
  ["doc-audit", "harn-doc-audit"],
  ["drift-detector", "harn-drift-detector"],
  ["handbook-writer", "harn-handbook-writer"],
  ["harness-guide", "harn-guide"],
  ["harness-upgrade", "harn-upgrade"],
  ["intent-writer", "harn-intent-writer"],
  ["lesson-miner", "harn-self-improve"],
  ["readme-writer", "harn-readme-writer"],
  ["spec-writer", "harn-spec-writer"],
  ["test-plan-writer", "harn-test-plan-writer"],
  ["workflow-writer", "harn-workflow-writer"],
  ["canvas", "harn-canvas"],
  ["decision", "harn-decision"],
  ["drift", "harn-drift"],
  ["handbook", "harn-handbook"],
  ["intent", "harn-intent"],
  ["lessons", "harn-improve"],
  ["readme", "harn-readme"],
  ["spec", "harn-spec"],
  ["test-plan", "harn-test-plan"],
  ["workflow", "harn-workflow"],
]);

export const MOVED_PATHS: ReadonlyMap<string, string> = new Map([
  // 2.3: the journeys pillar became the intents pillar.
  ["docs/journeys/README.md", "docs/intents/README.md"],
]);

/**
 * Files 1.x wrote or edited and 2.0 never touches again: MCP configurations
 * and engine settings holding the Stop hook. A manifest that still lists one
 * drops it with a warning; the file stays in place as the project's.
 */
export const RELEASED_PATHS: ReadonlyArray<string> = [
  ".mcp.json",
  ".codex/config.toml",
  ".opencode/opencode.json",
  ".opencode/mcp.json",
  ".claude/settings.json",
  ".codex/hooks.json",
];

// Includes legacy layouts so upgrades can remove their generated artifacts.
const MANAGED_DIRECTORIES = [
  ".claude/agents/",
  ".claude/commands/",
  ".claude/skills/",
  ".codex/agents/",
  ".codex/commands/",
  ".codex/skills/",
  ".agents/skills/",
  ".opencode/agents/",
  ".opencode/commands/",
  ".opencode/skills/",
  ".opencode/plugins/",
];

/**
 * Every location the harness may generate a file in, as git attribute
 * patterns rooted at the repository (docs/decisions/merge-driver-local-opt-in.md).
 */
export function managedPatterns(): string[] {
  return [
    ...[...MANAGED_FILES].map((path) => `/${path}`),
    ...MANAGED_DIRECTORIES.map((dir) => `/${dir}**`),
  ];
}

function canonicalTargetRoot(root: string): string {
  let ancestor = resolve(root);
  const missing: string[] = [];
  while (!lstatSync(ancestor, { throwIfNoEntry: false })) {
    missing.unshift(basename(ancestor));
    ancestor = dirname(ancestor);
  }
  const canonical = realpathSync(ancestor);
  if (!statSync(canonical).isDirectory()) {
    throw new Error(`harness target is not a directory: ${root}`);
  }
  return join(canonical, ...missing);
}

function assertManagedLocation(path: string): void {
  const invalidSegment = path
    .split("/")
    .some((part) => part === "" || part === "." || part === "..");
  if (
    isAbsolute(path) ||
    win32.isAbsolute(path) ||
    path.includes("\\") ||
    path.includes("\0") ||
    invalidSegment
  ) {
    throw new Error(`unsafe harness path: ${path}`);
  }
  if (!MANAGED_FILES.has(path) && !MANAGED_DIRECTORIES.some((prefix) => path.startsWith(prefix))) {
    throw new Error(`path is outside harness-managed locations: ${path}`);
  }
}

function assertNoSymbolicComponents(root: string, path: string): void {
  const parts = path.split("/");
  let current = root;
  for (const [index, part] of parts.entries()) {
    current = join(current, part);
    const info = lstatSync(current, { throwIfNoEntry: false });
    if (!info) return;
    if (info.isSymbolicLink()) {
      throw new Error(`symbolic link in harness path: ${path}`);
    }
    const isLeaf = index === parts.length - 1;
    if (isLeaf ? !info.isFile() : !info.isDirectory()) {
      throw new Error(`unexpected file type in harness path: ${path}`);
    }
  }
}

/**
 * Preflight the complete list before callers mutate any artifact. The target
 * itself may resolve through a symlink; every component below it, including
 * leaf files and the manifest, must be a regular file or directory, never a
 * symlink (even one pointing inside the target). Missing targets are allowed.
 * This checks the current filesystem, not concurrent changes by other processes.
 */
export function assertManagedPaths(root: string, files: ReadonlyArray<string>): void {
  for (const path of files) assertManagedLocation(path);
  const canonicalRoot = canonicalTargetRoot(root);
  for (const path of files) assertNoSymbolicComponents(canonicalRoot, path);
}
