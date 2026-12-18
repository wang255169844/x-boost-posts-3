// X boost entry (round 3): hand POSTS.json to the output directory.
// The house reads the post list from the repository itself and scores the
// reposts, quotes and likes those posts draw on X; this program only has to
// copy the file, twice, byte for byte, and exit cleanly.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
// The grader runs this from / with the repository read-only at /bot, so
// POSTS.json must be found beside this file, never relative to the cwd.
const botDir = process.env.MAKEFUN_BOT_DIR ?? new URL(".", import.meta.url).pathname;
const postsPath = join(botDir, "POSTS.json");

const parsed: unknown = JSON.parse(readFileSync(postsPath, "utf8"));
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error('POSTS.json must be {"posts": [...]} with 1 to 4 post addresses');
}
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not a post address: ${String(post)}`);
  }
}
// Each quote must bind a different pool post, so a duplicated address in
// the list would waste a slot; refuse it here instead of at grading time.
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists the same post address twice");
}

mkdirSync(outputDir, { recursive: true });
// Write fresh content rather than copying: a copy would inherit the
// repository file's read-only mode in the output folder.
writeFileSync(join(outputDir, "POSTS.json"), readFileSync(postsPath, "utf8"), { mode: 0o644 });
console.log(`x-boost round 3: ${posts.length} post(s) listed, POSTS.json copied to ${outputDir}`);
