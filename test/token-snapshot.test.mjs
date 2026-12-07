// The token snapshot attached to each release as sui-tokens.json (tools/token-snapshot.mjs,
// .github/workflows/token-snapshot.yml): schema 1 as the native siblings commit it, the registry
// exactly, the siblings' registryHash, and the same bytes for the same checkout.
import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SUI_REDUCED_MOTION_DURATION, SUI_TOKENS } from "@scshafe/ui/tokens";
import { TOKEN_KEYS, canonicalJson, formatSnapshot, readSnapshot, registryHash } from "../tools/token-snapshot.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const tool = join(repoRoot, "tools", "token-snapshot.mjs");

test("the snapshot is schema 1 with the source, hash and keys in the siblings' order", async () => {
  const snapshot = await readSnapshot(repoRoot);
  const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));
  assert.deepEqual(Object.keys(snapshot), ["schema", "source", "registryHash", "reducedMotionDuration", "tokens"]);
  assert.equal(snapshot.schema, 1);
  const hasGit = existsSync(join(repoRoot, ".git"));
  assert.deepEqual(Object.keys(snapshot.source), ["package", "version", "file", "fileSha256", ...(hasGit ? ["commit"] : [])]);
  assert.equal(snapshot.source.package, "@scshafe/ui");
  assert.equal(snapshot.source.version, pkg.version);
  assert.equal(snapshot.source.file, "src/tokens.ts");
  assert.equal(snapshot.source.fileSha256, createHash("sha256").update(readFileSync(join(repoRoot, "src/tokens.ts"))).digest("hex"));
  if (hasGit) assert.match(snapshot.source.commit, /^[0-9a-f]{40}$/);
  for (const token of snapshot.tokens) assert.deepEqual(Object.keys(token), TOKEN_KEYS);
});

test("the snapshot holds the registry the package exports", async () => {
  const snapshot = await readSnapshot(repoRoot);
  assert.equal(snapshot.reducedMotionDuration, SUI_REDUCED_MOTION_DURATION);
  assert.deepEqual(snapshot.tokens, SUI_TOKENS.map((token) => Object.fromEntries(TOKEN_KEYS.map((key) => [key, token[key] ?? null]))));
  assert.equal(snapshot.registryHash, registryHash(snapshot));
});

test("registryHash is the siblings' hash (known answer from tools/gen_tokens.py)", () => {
  // Computed with scshafe-ios tools/gen_tokens.py registry_hash() on the same data: sorted keys,
  // no whitespace, non-ASCII as is, null kept.
  const data = {
    reducedMotionDuration: "0s",
    tokens: [
      { name: "--sui-a", light: "#000000", dark: "#ffffff", themed: true, category: "color", role: "text", description: "Text — on “glass”." },
      { name: "--sui-b", light: "4px", dark: "4px", themed: false, category: "radius", role: null, description: "Radius." }
    ]
  };
  assert.equal(registryHash(data), "sha256:9f5f878779b775ad8bd257f6aa5e05fa7a010ef5c759e169607f88fb9e443ae5");
  assert.equal(canonicalJson({ b: [1, null], a: "é" }), '{"a":"é","b":[1,null]}');
});

test("the same checkout gives the same bytes, in two spaces with one trailing newline", async () => {
  const first = execFileSync(process.execPath, [tool, repoRoot], { encoding: "utf8" });
  const second = execFileSync(process.execPath, [tool, repoRoot], { encoding: "utf8" });
  assert.equal(first, second);
  assert.equal(first, formatSnapshot(await readSnapshot(repoRoot)));
  assert.match(first, /^\{\n {2}"schema": 1,\n/);
  assert.ok(first.endsWith("}\n") && !first.endsWith("\n\n"));
});
