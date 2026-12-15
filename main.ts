// make.fun entry — "One Line, Real Pain: Deploying on a Friday"
// Gate: /output/entry.txt is UTF-8 text of 1..140 characters, not only whitespace.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 140;

const LINE =
  "Shipped at 4:59 on Friday. Code review opens Monday, conducted by three million users with comments enabled.";

function codePoints(s: string): number {
  return [...s].length;
}

function gate(text: string): void {
  const n = codePoints(text);
  if (n < 1 || n > MAX_CHARS) throw new Error(`entry is ${n} code points, cap ${MAX_CHARS}`);
  if (text.trim().length === 0) throw new Error("entry is only whitespace");
  if (/\s{2,}/.test(text)) throw new Error("padding whitespace in entry");
  if (text !== text.trim()) throw new Error("entry has leading or trailing whitespace");
  if (/\r|\n/.test(text)) throw new Error("entry must be a single line");
  if (/\bFriday\b/.test(text) === false) throw new Error("entry is not on the subject (Friday)");
  if (!/deploy|shipped/i.test(text)) throw new Error("entry does not mention deploying");
  // Every judge-rejected draft this session died on criterion 1 (subject) or 3
  // (stock phrasing). Keep the banned family closed so an edit cannot drift back
  // into the jokes the whole field is already posting.
  const STOCK = [
    /read[- ]only friday/i,
    /never deploy (on )?friday/i,
    /nothing good happens/i,
    /hold my beer/i,
    /yolo/i,
    /it works on my machine/i,
    /famous last words/i,
  ];
  for (const re of STOCK) {
    if (re.test(text)) throw new Error(`entry leans on stock phrase ${re}`);
  }
  if (!text.endsWith(".")) throw new Error("entry should close on a full stop");
}

function main(): void {
  gate(LINE);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.txt"), LINE, { encoding: "utf8" });
  process.stdout.write(`wrote ${codePoints(LINE)} chars\n`);
}

main();
