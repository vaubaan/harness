import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { initCommand } from "../../src/cli/init.js";
import { MANIFEST_FILENAME, readManifest } from "../../src/cli/manifest.js";
import { mergeDriverCommand } from "../../src/cli/merge-driver.js";
import { mergeIntentsIndex, mergeManifest } from "../../src/cli/merge-generated.js";
import { uninstallCommand } from "../../src/cli/uninstall.js";
import { planUpdate, updateCommand } from "../../src/cli/update.js";
import { generatedFresh } from "../../src/linters/generated-fresh.js";

// Acceptance criteria of "Merge two branches without a conflict in a
// generated file" (docs/intents/work-in-parallel.md), and the contract of
// docs/decisions/merge-driver-local-opt-in.md.

const REPO = resolve(__dirname, "../..");
const PACKAGE_DIR = join(REPO, "src");
// Git runs the driver as a command: the CLI from the sources, through the
// loader the test runner ships.
const CLI = `node ${join(REPO, "node_modules/vite-node/vite-node.mjs")} --root ${REPO} ${join(PACKAGE_DIR, "cli/index.ts")}`;
const INDEX = "docs/intents/README.md";
let root: string;

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), "cah-merge-driver-")));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function git(...args: string[]): string {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" });
}

function tryGit(...args: string[]): { ok: boolean; output: string } {
  try {
    return { ok: true, output: git(...args) };
  } catch (error) {
    const failure = error as { stdout?: string; stderr?: string };
    return { ok: false, output: `${failure.stdout ?? ""}${failure.stderr ?? ""}` };
  }
}

function write(path: string, content: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

function intentFile(title: string, intents: string[]): string {
  const nodes = intents.map((intent) => `## ${intent}\n\nacceptance:\n- It works.\n`).join("\n");
  return `---\ntitle: ${title}\nstatus: proposed\nactors: [maintainer]\nspec: ../spec/s.md\nlast_reviewed: 2026-11-09\n---\n\n# ${title}\n\n${nodes}`;
}

function update(): void {
  updateCommand({ targetDir: root, packageDir: PACKAGE_DIR, backupDir: undefined });
}

/** A harnessed repository with one intent file, committed on `main`. */
function project(): void {
  git("init", "-q", "-b", "main");
  git("config", "user.email", "test@example.com");
  git("config", "user.name", "Test");
  write("README.md", "# Project\n");
  write("docs/intents/ship.md", intentFile("Ship", ["Build it"]));
  initCommand({ targetDir: root, engines: ["claude-code"], packageDir: PACKAGE_DIR });
  git("add", "-A");
  git("commit", "-q", "-m", "base");
}

/** A branch from `main` that adds or rewrites one intent file and re-renders. */
function branch(name: string, file: string, content: string): void {
  git("switch", "-q", "-c", name, "main");
  write(file, content);
  update();
  git("add", "-A");
  git("commit", "-q", "-m", name);
}

function optIn(): void {
  mergeDriverCommand({ targetDir: root, command: CLI });
}

describe("merge-driver: opt-in", () => {
  it("a project that did not opt in has no merge driver in its git configuration", () => {
    project();
    update();
    expect(tryGit("config", "--local", "--get-regexp", "^merge\\.").ok).toBe(false);
    expect(existsSync(join(root, ".git/info/attributes"))).toBe(false);
    expect(git("status", "--porcelain")).toBe("");
  });

  it("without the driver, two branches that each add an intent conflict", () => {
    project();
    branch("one", "docs/intents/alpha.md", intentFile("Alpha", ["Do alpha"]));
    branch("two", "docs/intents/beta.md", intentFile("Beta", ["Do beta"]));
    expect(tryGit("merge", "-q", "-m", "merge", "one").ok).toBe(false);
    expect(git("diff", "--name-only", "--diff-filter=U")).toMatch(/harness-manifest/);
  });

  it("registers in the local configuration only, and nothing is left to commit", () => {
    project();
    optIn();
    expect(git("config", "--local", "--get", "merge.vaubaan-harness.driver")).toMatch(
      /merge-file %O %A %B %P/,
    );
    const attributes = read(".git/info/attributes");
    expect(attributes).toMatch(/^\/AGENTS\.md merge=vaubaan-harness$/m);
    expect(attributes).toMatch(/^\/\.harness-manifest\.json merge=vaubaan-harness$/m);
    expect(attributes).toMatch(/^\/\.claude\/skills\/\*\* merge=vaubaan-harness$/m);
    expect(git("status", "--porcelain")).toBe("");
    // Running it twice writes one block.
    optIn();
    expect(read(".git/info/attributes").match(/>>> vaubaan-harness/g)).toHaveLength(1);
  });

  it("--remove takes the block and the configuration out, and keeps the rest", () => {
    project();
    write(".git/info/attributes", "*.png binary\n");
    optIn();
    const result = mergeDriverCommand({ targetDir: root, remove: true });
    expect(result).toMatchObject({ installed: false, changed: true });
    expect(read(".git/info/attributes")).toBe("*.png binary\n");
    expect(tryGit("config", "--local", "--get", "merge.vaubaan-harness.driver").ok).toBe(false);
    expect(mergeDriverCommand({ targetDir: root, remove: true }).changed).toBe(false);
  });

  it("uninstall removes the driver with the rest", () => {
    project();
    optIn();
    expect(uninstallCommand({ targetDir: root }).mergeDriverRemoved).toBe(true);
    expect(existsSync(join(root, ".git/info/attributes"))).toBe(false);
    expect(tryGit("config", "--local", "--get", "merge.vaubaan-harness.driver").ok).toBe(false);
  });

  it("refuses a directory that is not the root of a git repository", () => {
    expect(() => mergeDriverCommand({ targetDir: root })).toThrow(/not a git repository/);
    project();
    mkdirSync(join(root, "packages/app"), { recursive: true });
    expect(() => mergeDriverCommand({ targetDir: join(root, "packages/app") })).toThrow(
      /at the root of the git repository/,
    );
  });
});

describe("merge-driver: two branches that each add an intent", () => {
  it("merge with no conflict in docs/intents/README.md, and lint:generated-fresh passes with no manual step", () => {
    project();
    optIn();
    branch("one", "docs/intents/alpha.md", intentFile("Alpha", ["Do alpha"]));
    branch("two", "docs/intents/beta.md", intentFile("Beta", ["Do beta"]));
    const merge = tryGit("merge", "-q", "-m", "merge", "one");
    expect(merge.output).not.toMatch(/CONFLICT/);
    expect(merge.ok).toBe(true);
    expect(git("status", "--porcelain")).toBe("");
    const index = read(INDEX);
    expect(index).not.toMatch(/^[<=>]{7}/m);
    expect(index.indexOf("./alpha.md")).toBeLessThan(index.indexOf("./beta.md"));
    expect(index.indexOf("./beta.md")).toBeLessThan(index.indexOf("./ship.md"));
    expect(generatedFresh.run(root)).toEqual([]);
  });

  it("rebase one on the other the same way", () => {
    project();
    optIn();
    branch("one", "docs/intents/alpha.md", intentFile("Alpha", ["Do alpha"]));
    branch("two", "docs/intents/beta.md", intentFile("Beta", ["Do beta"]));
    const rebase = tryGit("rebase", "-q", "one");
    expect(rebase.output).not.toMatch(/CONFLICT/);
    expect(rebase.ok).toBe(true);
    expect(generatedFresh.run(root)).toEqual([]);
  });

  it("the next update only writes the fingerprint the merge could not know", () => {
    project();
    optIn();
    branch("one", "docs/intents/alpha.md", intentFile("Alpha", ["Do alpha"]));
    branch("two", "docs/intents/beta.md", intentFile("Beta", ["Do beta"]));
    git("merge", "-q", "-m", "merge", "one");
    expect(readManifest(root)?.fileHashes?.[INDEX]).toBeUndefined();
    const plan = planUpdate({ targetDir: root, packageDir: PACKAGE_DIR });
    expect(plan.result.filesToWrite).toEqual([MANIFEST_FILENAME]);
    update();
    expect(readManifest(root)?.fileHashes?.[INDEX]).toMatch(/^[a-f0-9]{64}$/);
  });

  it("two intents added to the same file, in different places, merge into the render too", () => {
    project();
    optIn();
    git("switch", "-q", "main");
    write(
      "docs/intents/ship.md",
      intentFile("Ship", ["Build it", "Test it", "Package it", "Release it"]),
    );
    update();
    git("add", "-A");
    git("commit", "-q", "-m", "more intents");
    branch(
      "one",
      "docs/intents/ship.md",
      intentFile("Ship", ["Plan it", "Build it", "Test it", "Package it", "Release it"]),
    );
    branch(
      "two",
      "docs/intents/ship.md",
      intentFile("Ship", ["Build it", "Test it", "Package it", "Release it", "Announce it"]),
    );
    expect(tryGit("merge", "-q", "-m", "merge", "one").ok).toBe(true);
    expect(generatedFresh.run(root)).toEqual([]);
  });

  it("a file the harness did not generate still conflicts as git would", () => {
    project();
    optIn();
    branch("one", "README.md", "# Project one\n");
    branch("two", "README.md", "# Project two\n");
    expect(tryGit("merge", "-q", "-m", "merge", "one").ok).toBe(false);
    expect(git("diff", "--name-only", "--diff-filter=U").trim()).toBe("README.md");
    expect(read("README.md")).toMatch(/^<{7}/m);
  });
});

describe("merge of a generated file from its three versions", () => {
  const manifest = (hashes: Record<string, string>, extra: Record<string, unknown> = {}) =>
    `${JSON.stringify({ version: "6", harnessVersion: "3.1.0", engines: ["claude-code"], renderedAt: "2027-01-01T00:00:00.000Z", files: Object.keys(hashes).sort(), fileHashes: hashes, ...extra }, null, 2)}\n`;
  const h = (char: string) => char.repeat(64);

  it("manifest: keeps what one side changed, drops a fingerprint both changed", () => {
    const base = manifest({ "AGENTS.md": h("a"), [INDEX]: h("b"), "CLAUDE.md": h("c") });
    const ours = manifest(
      { "AGENTS.md": h("a"), [INDEX]: h("d"), "CLAUDE.md": h("c") },
      { renderedAt: "2027-01-02T00:00:00.000Z" },
    );
    const theirs = manifest(
      { "AGENTS.md": h("e"), [INDEX]: h("f"), ".claude/skills/x/SKILL.md": h("9") },
      { renderedAt: "2027-01-03T00:00:00.000Z" },
    );
    const merged = JSON.parse(mergeManifest(base, ours, theirs) as string);
    expect(merged.files).toEqual([".claude/skills/x/SKILL.md", "AGENTS.md", INDEX]);
    expect(merged.fileHashes).toEqual({
      "AGENTS.md": h("e"),
      ".claude/skills/x/SKILL.md": h("9"),
    });
    expect(merged.renderedAt).toBe("2027-01-03T00:00:00.000Z");
    expect(merged.engines).toEqual(["claude-code"]);
  });

  it("manifest: a version that is not JSON is left to git", () => {
    expect(mergeManifest("{}", "<<<<<<< ours", "{}")).toBeNull();
  });

  it("index: blocks are merged per intent file and sorted by file name", () => {
    const index = (...blocks: string[]) => `# Intents\n\nIntro.\n\n${blocks.join("\n")}\n`;
    const ship = "- [Ship](./ship.md) — proposed · maintainer\n  - Build it — proposed";
    const alpha = "- [Alpha](./alpha.md) — proposed · maintainer\n  - Do alpha — proposed";
    const beta = "- [Beta](./beta.md) — proposed · maintainer\n  - Do beta — proposed";
    expect(mergeIntentsIndex(index(ship), index(beta, ship), index(alpha, ship))).toBe(
      index(alpha, beta, ship),
    );
    // A file one side removed leaves; a block one side changed follows that side.
    const shipped = "- [Ship](./ship.md) — implemented · maintainer\n  - Build it — implemented";
    expect(mergeIntentsIndex(index(alpha, ship), index(ship), index(alpha, shipped))).toBe(
      index(shipped),
    );
  });

  it("index: something that is not an index is left to the text merge", () => {
    expect(
      mergeIntentsIndex("# Intents\n", "- [A](./a.md)\nstray line\n", "# Intents\n"),
    ).toBeNull();
  });
});
