/**
 * Pets Complain: One Line, One Laugh — make.fun bounty entry.
 *
 * Writes exactly one complaint line (1–140 characters), in the voice of
 * a cat whose human came home late, smelling of other cats, and dismissed
 * the empty bowl with "in a minute", to
 * $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output/entry.txt).
 *
 * Node 22+, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by a 1–140 character
 * length gate and verified by reading the file back after writing.
 * The output directory is never chmodded; only the file is written
 * with mode 0644.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "You left at 8, came home smelling like other cats, and called my empty bowl 'in a minute.' It's been forty minutes. I counted.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

const MAX_CHARS = 140;

if (ENTRY.length < 1 || ENTRY.length > MAX_CHARS) {
  throw new Error(
    `entry must be 1-${MAX_CHARS} characters, got ${ENTRY.length}`,
  );
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}
// One line only: the bounty asks for a single complaint line.
if (/[\r\n]/.test(ENTRY)) {
  throw new Error("entry must be a single line with no line breaks");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });
// Guarantee mode 0644 regardless of the caller's umask; the output
// directory itself is never chmodded.
chmodSync(OUTPUT_FILE, 0o644);

const back = readFileSync(OUTPUT_FILE, "utf8");
if (back !== ENTRY) {
  throw new Error(
    `read-back check failed: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(back)}`,
  );
}

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
