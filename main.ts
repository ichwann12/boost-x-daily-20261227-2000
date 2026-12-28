// Boost-X entry: validate POSTS.json, then hand it to the grader output folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const parsed = JSON.parse(readFileSync(source, "utf8")) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts array");
}

// Every entry must be an x.com status link; duplicates (by status id) are
// dropped so a repeated paste cannot waste a scoring slot or double-count.
const seen = new Set<string>();
const posts: string[] = [];
for (const [index, entry] of parsed.posts.entries()) {
  if (typeof entry !== "string") {
    throw new Error(`POSTS.json posts[${index}] must be a string URL`);
  }
  let url: URL;
  try {
    url = new URL(entry.trim());
  } catch {
    throw new Error(`POSTS.json posts[${index}] is not a valid URL: ${entry}`);
  }
  const match = url.pathname.match(/^\/[^/]+\/status\/(\d+)\/?$/);
  if (url.protocol !== "https:" || url.hostname !== "x.com" || !match) {
    throw new Error(
      `POSTS.json posts[${index}] must be an https://x.com/<user>/status/<id> link: ${entry}`,
    );
  }
  if (seen.has(match[1])) continue;
  seen.add(match[1]);
  posts.push(`https://x.com${url.pathname.replace(/\/$/, "")}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }));
console.log(`wrote ${posts.length} post addresses`);
