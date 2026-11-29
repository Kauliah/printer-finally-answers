// The Printer Finally Answers — make.fun bounty entry.
//
// The office printer, after years of paper jams, cryptic error codes and
// thumps from everyone staring at it, finally says its piece. One line,
// written to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR when set, which is
// how the grader runs it: node /bot/main.ts with MAKEFUN_OUTPUT_DIR=/output).
//
// The line is a single sentence in the machine's own voice: weary, literal,
// faintly passive-aggressive, and keeping count of every sheet it has fed.
// The count is the joke's spine — a device that has fed 41,209 sheets
// knows exactly how little thanks it got for them.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "41,209 pages printed, zero thank-yous, one jam — and I am the one getting thumped.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  // The gate counts characters as Unicode code points, so measure the
  // line that way instead of UTF-16 code units.
  const length = [...line].length;
  if (length < 1 || length > 240) {
    fail(`line must be 1-240 characters, got ${length}`);
  }
  if (line !== line.trim()) {
    fail("line must not have leading or trailing whitespace");
  }
  // U+2028 and U+2029 are line breaks that /[\r\n]/ does not catch.
  if (/[\r\n\u2028\u2029]/.test(line)) {
    fail("line must be a single line");
  }
  for (const ch of line) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || code === 0x7f) {
      fail("line must not contain control characters");
    }
  }
}

function main(): void {
  validate(LINE);
  const outDir = (process.env.MAKEFUN_OUTPUT_DIR || "").trim() || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, LINE, "utf8");
  // Read it back and check what actually landed on disk, so a write that
  // silently altered the text cannot slip through to the judge.
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== LINE) {
    fail("read-back mismatch: entry.txt differs from the line");
  }
  validate(readBack);
  console.log(`wrote ${[...LINE].length} characters to ${outPath}`);
  console.log(LINE);
}

main();
