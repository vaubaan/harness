import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { INTENTS_INDEX_EMPTY } from "../renderers/intents-index.js";

/**
 * Three-way merges of generated files, from their three versions alone:
 * the driver runs while git is still merging, so the merged sources are
 * not on disk and nothing here renders
 * (docs/decisions/merge-driver-local-opt-in.md).
 */

function pick<T>(base: T, ours: T, theirs: T): T {
  return ours === base ? theirs : ours;
}

function mergeSet(
  base: ReadonlyArray<string>,
  ours: ReadonlyArray<string>,
  theirs: ReadonlyArray<string>,
): string[] {
  const inBase = new Set(base);
  const inOurs = new Set(ours);
  const inTheirs = new Set(theirs);
  const merged = new Set<string>();
  for (const item of [...ours, ...theirs]) {
    const both = inOurs.has(item) && inTheirs.has(item);
    // Present on one side only: added there, or removed on the other.
    if (both || !inBase.has(item)) merged.add(item);
  }
  return [...merged].sort();
}

type Json = Record<string, unknown>;

function parseObject(text: string): Json | null {
  if (text.trim() === "") return {};
  try {
    const value: unknown = JSON.parse(text);
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? (value as Json)
      : null;
  } catch {
    return null;
  }
}

function list(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function record(value: unknown): Record<string, string> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, string>)
    : {};
}

const MANIFEST_KEYS = [
  "version",
  "harnessVersion",
  "engines",
  "renderedAt",
  "files",
  "fileHashes",
  "overridesDir",
  "preservedFiles",
];

/**
 * The manifest, entry by entry. A fingerprint both sides changed to
 * different values is dropped: the merged file is neither side's, and
 * `update` rewrites a generated file that has no fingerprint.
 * Returns null when a version is not a manifest.
 */
export function mergeManifest(
  baseText: string,
  oursText: string,
  theirsText: string,
): string | null {
  const base = parseObject(baseText);
  const ours = parseObject(oursText);
  const theirs = parseObject(theirsText);
  if (!base || !ours || !theirs) return null;

  const files = mergeSet(list(base.files), list(ours.files), list(theirs.files));
  const baseHashes = record(base.fileHashes);
  const oursHashes = record(ours.fileHashes);
  const theirsHashes = record(theirs.fileHashes);
  const hashes: Record<string, string> = {};
  const order = [...new Set([...Object.keys(oursHashes), ...Object.keys(theirsHashes)])];
  for (const path of order) {
    if (!files.includes(path)) continue;
    const o = baseHashes[path];
    const a = oursHashes[path];
    const b = theirsHashes[path];
    const merged = a === b || b === o ? a : a === o ? b : undefined;
    if (merged !== undefined) hashes[path] = merged;
  }

  const merged: Json = {};
  for (const key of new Set([...MANIFEST_KEYS, ...Object.keys(ours), ...Object.keys(theirs)])) {
    if (key === "files") merged.files = files;
    else if (key === "fileHashes") {
      if (ours.fileHashes !== undefined || theirs.fileHashes !== undefined)
        merged.fileHashes = hashes;
    } else if (key === "engines" || key === "preservedFiles") {
      const value = mergeSet(list(base[key]), list(ours[key]), list(theirs[key]));
      if (value.length > 0 || key === "engines") merged[key] = value;
    } else if (key === "renderedAt") {
      const a = typeof ours.renderedAt === "string" ? ours.renderedAt : "";
      const b = typeof theirs.renderedAt === "string" ? theirs.renderedAt : "";
      merged.renderedAt = a > b ? a : b;
    } else {
      const value = pick(base[key], ours[key], theirs[key]);
      if (value !== undefined) merged[key] = value;
    }
  }
  return `${JSON.stringify(merged, null, 2)}\n`;
}

interface Index {
  header: string[];
  blocks: Map<string, string>;
}

const BLOCK_START = /^- \[.*\]\(\.\/([^)]+)\)/;

/** One block per intent file: its level-1 line and the indented lines under it. */
function parseIndex(text: string): Index | null {
  const lines = text.replace(/\n$/, "").split("\n");
  const header: string[] = [];
  const blocks = new Map<string, string[]>();
  let current: string[] | undefined;
  for (const line of lines) {
    const start = BLOCK_START.exec(line);
    if (start?.[1]) {
      if (blocks.has(start[1])) return null;
      current = [line];
      blocks.set(start[1], current);
    } else if (!current) {
      header.push(line);
    } else if (line.startsWith("  ")) {
      current.push(line);
    } else {
      return null;
    }
  }
  return {
    header,
    blocks: new Map([...blocks].map(([file, block]) => [file, block.join("\n")])),
  };
}

/** Git's own line merge; null when the two sides overlap. */
export function mergeText(base: string, ours: string, theirs: string): string | null {
  const dir = mkdtempSync(join(tmpdir(), "harness-merge-"));
  try {
    const paths = [ours, base, theirs].map((content, index) => {
      const path = join(dir, String(index));
      writeFileSync(path, content);
      return path;
    });
    const result = spawnSync("git", ["merge-file", "-p", ...paths], { encoding: "utf8" });
    return result.status === 0 ? result.stdout : null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * `docs/intents/README.md`, block by block. The index is one block per
 * intent file, sorted by file name, so the merge of two branches that
 * touched different files is the index the render produces. A block both
 * sides rewrote on the same lines keeps ours. Returns null when a version
 * is not an index.
 */
export function mergeIntentsIndex(
  baseText: string,
  oursText: string,
  theirsText: string,
): string | null {
  const base = parseIndex(baseText);
  const ours = parseIndex(oursText);
  const theirs = parseIndex(theirsText);
  if (!base || !ours || !theirs) return null;

  const merged = new Map<string, string>();
  for (const file of new Set([...ours.blocks.keys(), ...theirs.blocks.keys()])) {
    const o = base.blocks.get(file);
    const a = ours.blocks.get(file);
    const b = theirs.blocks.get(file);
    let block: string | undefined;
    if (a === b || b === o) block = a;
    else if (a === o) block = b;
    else if (a !== undefined && b !== undefined) {
      block = mergeText(`${o ?? ""}\n`, `${a}\n`, `${b}\n`)?.replace(/\n$/, "") ?? a;
    } else block = a ?? b;
    if (block !== undefined) merged.set(file, block);
  }

  const files = [...merged.keys()].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
  const source = ours.blocks.size > 0 || theirs.blocks.size === 0 ? ours : theirs;
  const header = source.header.filter((line) => files.length === 0 || line !== INTENTS_INDEX_EMPTY);
  while (header.length > 0 && header[header.length - 1] === "") header.pop();
  if (files.length === 0) return `${header.join("\n")}\n`;
  const lines = [...header, "", ...files.map((file) => merged.get(file) as string)];
  return `${lines.join("\n")}\n`;
}
