// The catalog typechecks (0.10.0): test/support/catalog.mjs renders every public component with
// realistic props, and tsc --strict checks it against the built declarations (lib/*.d.ts, through
// the package's own exports), so a documented prop a TypeScript host cannot pass fails here. The
// components that were JavaScript before 0.10.0 shipped declarations like `title?: null`.
import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

test("every catalog entry's props typecheck against the shipped declarations (strict)", () => {
  const config = JSON.parse(readFileSync(join(repoRoot, "tsconfig.catalog.json"), "utf8"));
  assert.equal(config.compilerOptions.strict, true);
  assert.equal(config.compilerOptions.checkJs, true);
  assert.deepEqual(config.files, ["test/support/catalog.mjs"]);
  const result = spawnSync(process.execPath, [join(repoRoot, "node_modules/typescript/bin/tsc"), "--project", "tsconfig.catalog.json"], {
    cwd: repoRoot,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, `tsc reported:\n${result.stdout}${result.stderr}`);
});

test("src/ holds no JavaScript sources: every module ships declarations from TypeScript", () => {
  const listed = spawnSync("git", ["ls-files", "src"], { cwd: repoRoot, encoding: "utf8" });
  if (listed.status !== 0) return; // not a git checkout (a packed copy): nothing to compare
  const javascript = listed.stdout.split("\n").filter((file) => /\.(?:js|jsx|mjs|cjs)$/.test(file));
  assert.deepEqual(javascript, []);
});
