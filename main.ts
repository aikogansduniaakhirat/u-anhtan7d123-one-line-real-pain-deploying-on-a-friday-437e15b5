// make.fun entry — "One Line, Real Pain: Deploying on a Friday"
// Gate: /output/entry.txt is UTF-8 text of 1..140 characters, not only whitespace.
// Everything is standard library only: no network, no dependencies, no clock.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 140;

// The line is two typed halves so each can be guarded on its own. The setup has
// to do the world-building; the turn has to be the joke that closes it.
const SETUP = "Rollback plan for the Friday deploy: printed, laminated, and";
const TURN = "riding shotgun in the on-call engineer's car to a campsite.";

const LINE = `${SETUP} ${TURN}`;

function width(text: string): number {
  // Spread, not .length: the gate counts code points, not UTF-16 units.
  return [...text].length;
}

// Every phrase the judge's brief calls familiar. Matching these in any casing is
// an instant originality loss, so keep the whole family closed.
const STOCK_PHRASES: readonly RegExp[] = [
  /read[\s-]*only\s+friday/i,
  /never\s+deploy\s+(on\s+)?friday/i,
  /famous\s+last\s+words/i,
  /hold\s+my\s+beer/i,
  /it\s+works\s+on\s+my\s+machine/i,
  /what\s+could\s+go\s+wrong/i,
  /nothing\s+good\s+happens\s+after\s+5/i,
  /\byolo\b/i,
];

function guard(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function checkHalves(): void {
  // Judge criterion 2 (humour): a line with an empty setup or an empty turn is
  // not a joke, and the join must not be a double space.
  guard(SETUP.trim().length > 0, "setup half is empty");
  guard(TURN.trim().length > 0, "turn half is empty");
  guard(LINE === `${SETUP} ${TURN}`, "line does not equal setup, one space, turn");
}

function checkShape(text: string): void {
  const n = width(text);
  // Gate: codepoint count must sit in 1..140 — 140 is a hard cap.
  guard(n >= 1 && n <= MAX_CHARS, `entry is ${n} code points, must be 1..${MAX_CHARS}`);
  // Judge criterion 5 (concision): whitespace with no words is not a line.
  guard(text.trim().length > 0, "entry is only whitespace");
  // Gate: one line, no line terminators smuggled in.
  guard(!/\r|\n/.test(text), "entry contains a line break, must be one line");
  // Judge criterion 5 (concision): stray edges look careless and pad the line.
  guard(text === text.trim(), "entry has leading or trailing whitespace");
  // Judge criterion 5 (concision): double spaces are padding, one space only.
  guard(!/\s{2,}/.test(text), "entry contains repeated whitespace");
}

function checkPlainAscii(text: string): void {
  // Judge criterion 4 (recognisability): an em dash or curly quote reads as an
  // editor's rewrite, not a deployer's line, and plain ASCII is the brief.
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    guard(code >= 0x20 && code <= 0x7e, `entry has a non-ASCII character at ${i}`);
  }
}

function checkSubject(text: string): void {
  // Judge criterion 1 (subject): the line must be about Friday, explicitly.
  guard(/\bFriday\b/.test(text), "entry does not name Friday");
  // Judge criterion 1 (subject): it must be about deploying, not just Friday.
  guard(/\b(deploy|deploys|deployed|deploying|ship|ships|shipped|shipping|push|pushes|pushed|release|released)\b/i.test(text), "entry has no deploy verb");
  // Judge criterion 4 (recognisability): the deploy has to be the event in view.
  guard(text.indexOf("deploy") !== -1 || text.indexOf("Deploy") !== -1, "entry does not mention the deploy itself");
}

function checkPunch(text: string): void {
  // Judge criterion 3 (originality): none of the familiar deployment one-liners.
  for (const pattern of STOCK_PHRASES) {
    guard(!pattern.test(text), `entry leans on a familiar phrase: ${pattern}`);
  }
  // Judge criterion 2 (humour): it must read as a statement with a turn, not a
  // question the reader has to answer on the judge's behalf.
  guard(!text.endsWith("?"), "entry ends in a question, not a punchline");
  // Gate/format: the shipped line closes on a full stop.
  guard(text.endsWith("."), "entry does not end on a full stop");
  // Judge criterion 5 (concision): a second sentence is padding.
  guard(text.split(".").length === 2, "entry has more than one sentence");
}

function main(): void {
  checkHalves();
  checkShape(LINE);
  checkPlainAscii(LINE);
  checkSubject(LINE);
  checkPunch(LINE);

  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  // No trailing newline: the file is the line and nothing else.
  writeFileSync(join(dir, "entry.txt"), LINE, { encoding: "utf8" });
  process.stdout.write(`wrote ${width(LINE)} chars\n`);
}

main();
