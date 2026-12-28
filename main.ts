// Boost-X entry: hand POSTS.json to the grader output folder.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const parsed = JSON.parse(readFileSync(source, "utf8")) as { posts?: unknown };
if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`wrote ${parsed.posts.length} post addresses`);
