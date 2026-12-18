// X boost entry (round 3): hand POSTS.json to the output directory.
// The house reads the post list from the repository itself and scores the
// reposts, quotes and likes those posts draw on X; this program only has to
// copy the file, twice, byte for byte, and exit cleanly.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsPath = join(process.cwd(), "POSTS.json");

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
copyFileSync(postsPath, join(outputDir, "POSTS.json"));
console.log(`x-boost round 3: ${posts.length} post(s) listed, POSTS.json copied to ${outputDir}`);
