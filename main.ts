// Entry program for the make.fun "Boost make.fun's newest posts on X"
// bounty, round of 29 December 2026.
//
// The real entry is the list of X posts in POSTS.json beside this file:
// four quote posts, each answering a different recent @makefunai post.
// This program simply copies that list into the output directory the
// grader provides, byte for byte, so the run is deterministic and the
// same on every invocation.
//
// Environment:
//   MAKEFUN_BOT_DIR     directory holding POSTS.json (default "/bot")
//   MAKEFUN_OUTPUT_DIR  directory to write POSTS.json into (default "/output")
//
// Node.js standard library only. No network, no clock, no randomness.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source: string = join(botDir, "POSTS.json");
const target: string = join(outputDir, "POSTS.json");

// Sanity-check the entry list before handing it over: a JSON object with a
// "posts" array of one to four X status addresses. Failing loudly here is
// better than shipping a malformed list the house would refuse anyway.
const STATUS_URL: RegExp =
  /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function checkPosts(raw: string): void {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("POSTS.json must hold a JSON object");
  }
  const posts: unknown = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must list between one and four posts");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !STATUS_URL.test(post)) {
      throw new Error(`not an X status address: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error("POSTS.json lists a post twice");
  }
}

checkPosts(readFileSync(source, "utf8"));

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, target);
