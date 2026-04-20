import { build, context } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const watch = process.argv.includes("--watch");
const outdir = "dist";

if (existsSync(outdir)) await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });

const common = {
  bundle: true,
  target: "es2020",
  outdir,
  sourcemap: true,
  logLevel: "info"
};

const popupOpts = {
  ...common,
  entryPoints: { popup: "src/ui/popup.ts" },
  format: "esm"
};

const badgesOpts = {
  ...common,
  entryPoints: { badges: "src/ui/badges.ts" },
  format: "iife"
};

async function copyStatic() {
  await cp("public", outdir, { recursive: true });
  await cp("manifest.json", path.join(outdir, "manifest.json"));
}

if (watch) {
  const [popup, badges] = await Promise.all([context(popupOpts), context(badgesOpts)]);
  await Promise.all([popup.watch(), badges.watch()]);
  await copyStatic();
  console.log("Watching for changes...");
} else {
  await Promise.all([build(popupOpts), build(badgesOpts)]);
  await copyStatic();
  console.log("Build complete: dist/");
}
