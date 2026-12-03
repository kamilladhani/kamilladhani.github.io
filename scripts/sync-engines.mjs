#!/usr/bin/env node
// Builds the Flipslap and Whereland game engines into src/vendor/ as a minified ES module plus
// comment-free type declarations, and records the source commit. The engines' repos are private:
// never copy their TypeScript source into this (public) repo.
// Usage: FLIPSLAP_REPO=../ers-remix WHERELAND_REPO=../country-guessing-game node scripts/sync-engines.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "esbuild";

const engines = [
  { name: "flipslap-engine", repo: "kamilladhani/ers-remix", dir: process.env.FLIPSLAP_REPO ?? "../ers-remix", modules: {} },
  {
    name: "whereland-engine",
    repo: "kamilladhani/country-guessing-game",
    dir: process.env.WHERELAND_REPO ?? "../country-guessing-game",
    // The engine imports a sibling workspace package.
    modules: {
      "@country-game/data/normalize": {
        path: "packages/data/src/normalize.ts",
        declaration: "export function normalizeName(input: string): string;",
      },
    },
  },
];

const tsc = resolve("node_modules/.bin/tsc");

for (const e of engines) {
  const repoDir = resolve(e.dir);
  const src = join(repoDir, "packages/engine/src");
  const out = resolve("src/vendor", e.name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  await build({
    entryPoints: [join(src, "index.ts")],
    outfile: join(out, "index.js"),
    bundle: true,
    format: "esm",
    target: "es2022",
    minify: true,
    legalComments: "none",
    alias: Object.fromEntries(Object.entries(e.modules).map(([id, m]) => [id, join(repoDir, m.path)])),
    logLevel: "warning",
  });

  // Type declarations only (no bodies, no comments), via a throwaway tsconfig.
  const tmp = mkdtempSync(join(tmpdir(), "engine-types-"));
  const stubs = Object.entries(e.modules).map(([id, m]) => `declare module "${id}" { ${m.declaration} }`).join("\n");
  writeFileSync(join(tmp, "stubs.d.ts"), stubs);
  writeFileSync(
    join(tmp, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022", module: "ESNext", moduleResolution: "Bundler", strict: true, skipLibCheck: true,
        declaration: true, emitDeclarationOnly: true, removeComments: true, rootDir: src, outDir: out,
      },
      files: [...readdirSync(src).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).map((f) => join(src, f)), join(tmp, "stubs.d.ts")],
    }),
  );
  execFileSync(tsc, ["-p", join(tmp, "tsconfig.json")], { stdio: "inherit" });
  rmSync(tmp, { recursive: true, force: true });
  // Inline the stub declarations so the emitted types don't import a package this repo doesn't have.
  for (const f of readdirSync(out).filter((f) => f.endsWith(".d.ts"))) {
    let text = readFileSync(join(out, f), "utf8");
    for (const [id, m] of Object.entries(e.modules)) {
      text = text.replace(new RegExp(`^import \\{[^}]*\\} from "${id}";$`, "m"), `declare ${m.declaration.replace(/^export /, "")}`);
    }
    writeFileSync(join(out, f), text);
  }

  const sha = execFileSync("git", ["-C", repoDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  writeFileSync(
    join(out, "SOURCE.md"),
    `# Built from a private repo — do not edit\n\nMinified build of \`${e.repo}@${sha}\` (\`packages/engine/src\`), made on ${new Date().toISOString().slice(0, 10)}.\nRebuild with \`node scripts/sync-engines.mjs\`. Never copy the TypeScript source here: this repo is public.\n`,
  );
  console.log(`${e.name}: built from ${e.repo}@${sha.slice(0, 7)}`);
}
