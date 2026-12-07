#!/usr/bin/env node
// The token snapshot (sui-tokens.json, schema 1): the token registry in src/tokens.ts as JSON, for
// the native siblings (scshafe-qt, scshafe-ios), which commit the same shape and compare it with
// this file by registryHash. .github/workflows/token-snapshot.yml attaches it to each release.
//
//   node tools/token-snapshot.mjs [<checkout>] [--out <file>]
//
// <checkout> (default: this repository) is a scshafe-ui checkout at a release: it reads its
// package.json and src/tokens.ts (Node strips the types; no install or build is needed), and
// records `git rev-parse HEAD` as source.commit when the checkout is a git work tree.
//
// The output is a function of those inputs only: the same tag gives the same bytes. Its shape and
// registryHash are those of the siblings' tools/gen_tokens.py: token keys in TOKEN_KEYS order
// (an absent key is null), source keys in the order below, two-space indentation, non-ASCII
// written as is, one trailing newline; registryHash is the sha256 of the canonical JSON (sorted
// keys, no whitespace) of { reducedMotionDuration, tokens }.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const SNAPSHOT_SCHEMA = 1;
export const PACKAGE_NAME = "@scshafe/ui";
export const SOURCE_FILE = "src/tokens.ts";
export const TOKEN_KEYS = ["name", "light", "dark", "themed", "category", "role", "description"];
const CATEGORIES = new Set(["color", "surface", "border", "shadow", "radius", "font", "space", "clamp", "motion", "material"]);
const ROLES = new Set([null, "text", "surface", "overlay", "indicator", "decorative"]);

/** JSON with object keys sorted and no whitespace, as Python's json.dumps(sort_keys=True,
 * separators=(",", ":"), ensure_ascii=False) writes it for these values. */
export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function registryHash({ reducedMotionDuration, tokens }) {
  return `sha256:${createHash("sha256").update(canonicalJson({ reducedMotionDuration, tokens }), "utf8").digest("hex")}`;
}

function fail(message) {
  throw new Error(`token-snapshot: ${message}`);
}

function validate(tokens, reducedMotionDuration) {
  if (typeof reducedMotionDuration !== "string" || reducedMotionDuration === "") fail("SUI_REDUCED_MOTION_DURATION is not a string");
  if (!Array.isArray(tokens) || tokens.length === 0) fail("SUI_TOKENS is empty");
  const names = new Set();
  for (const token of tokens) {
    const name = token.name;
    if (typeof name !== "string" || !/^--sui-[a-z0-9-]+$/.test(name)) fail(`${JSON.stringify(name)} is not a --sui-* custom property`);
    if (names.has(name)) fail(`duplicate token ${name}`);
    names.add(name);
    if (!CATEGORIES.has(token.category)) fail(`${name}: unknown category ${JSON.stringify(token.category)}`);
    if (!ROLES.has(token.role)) fail(`${name}: unknown role ${JSON.stringify(token.role)}`);
    if (typeof token.light !== "string" || typeof token.dark !== "string") fail(`${name}: light and dark must be strings`);
    if (typeof token.themed !== "boolean") fail(`${name}: themed must be a boolean`);
  }
}

/** The snapshot object for the checkout at `root`. */
export async function readSnapshot(root) {
  const dir = resolve(root);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  if (pkg.name !== PACKAGE_NAME) fail(`${dir} is ${JSON.stringify(pkg.name)}, not ${PACKAGE_NAME}`);
  if (typeof pkg.version !== "string" || pkg.version === "") fail(`${dir}/package.json has no version`);
  const file = join(dir, SOURCE_FILE);
  if (!existsSync(file)) fail(`${file} does not exist`);
  const registry = await import(pathToFileURL(file).href);
  // Plain data, as the siblings' reader gets it through JSON.stringify.
  const raw = JSON.parse(JSON.stringify({ tokens: registry.SUI_TOKENS, reducedMotionDuration: registry.SUI_REDUCED_MOTION_DURATION }));
  const tokens = raw.tokens.map((token) => Object.fromEntries(TOKEN_KEYS.map((key) => [key, token[key] ?? null])));
  validate(tokens, raw.reducedMotionDuration);
  const source = {
    package: PACKAGE_NAME,
    version: pkg.version,
    file: SOURCE_FILE,
    fileSha256: createHash("sha256").update(readFileSync(file)).digest("hex")
  };
  if (existsSync(join(dir, ".git"))) {
    source.commit = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  }
  return {
    schema: SNAPSHOT_SCHEMA,
    source,
    registryHash: registryHash({ reducedMotionDuration: raw.reducedMotionDuration, tokens }),
    reducedMotionDuration: raw.reducedMotionDuration,
    tokens
  };
}

/** The snapshot file's bytes. */
export function formatSnapshot(snapshot) {
  return `${JSON.stringify(snapshot, null, 2)}\n`;
}

async function main(argv) {
  let root = ".";
  let out = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--out") out = argv[++index] ?? fail("--out needs a file");
    else if (arg.startsWith("-")) fail(`unknown option ${arg}`);
    else root = arg;
  }
  const text = formatSnapshot(await readSnapshot(root));
  if (out) writeFileSync(out, text);
  else process.stdout.write(text);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
