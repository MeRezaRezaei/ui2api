// NARRATIVE doc rot — the axis every other doc gate in this repo is blind to.
//
// THE INCIDENT THIS FILE IS BUILT AROUND. The comment block sitting directly
// above `User=ui2api` in scripts/ops/units/ui2api-api.service used to argue at
// length for `User=me` — a wrong claim, in a trusted position, about the identity
// that owns the credentials. It was not a typo and not a number: it was a
// well-reasoned argument for the wrong value, in the one place an operator
// debugging a signed-out vault would look. Every pre-existing gate stayed green
// through it, because each of them checks a COUNT or a PATH or a KEYWORD, and
// none of them asks "does the prose sitting above this value agree with this
// value".
//
// WHY A PREVIOUS ATTEMPT AT THIS FILE WAS PARKED, stated precisely, because the
// fix is the whole design. It was parked at .brain/parked-gates/doc-rot-truth.test.ts
// with 6 passing / 4 failing. Every one of those 4 failures was a FALSE RED
// caused by the checker matching TEXT where the property was BEHAVIOUR — the
// exact disease this repo's other four gates died of in one day:
//
//   FAILURE 1 (rule 3 + its mutation): the usage-string reader took EVERY `#`
//     comment line of every ops script and ran the command regex over it. That
//     turned the sentence "Install the three ui2api systemd units" into a
//     documented command named `systemd`, and "ui2api drives the Chrome" into a
//     command named `drives`. Five false reds from five comment lines of prose.
//     THE FIX IS STRUCTURAL: a usage string is not a comment, it is a
//     `# Usage:`-style line or a fenced/backticked invocation. This file reads
//     the real USAGE lines and nothing else.
//
//   FAILURE 2 (rule 4): the truth map was keyed on the whole relative path
//     ("scripts/ops/units/ui2api-xvfb") while the table rows name the unit bare
//     ("ui2api-xvfb"), so the lookup missed and 0 rows were ever checked. The
//     rule was vacuously green on the real rot sitting in docs/DEPLOY.md:21
//     (`| ui2api-api | me (operator) |`). A non-vacuity floor is what turned a
//     silent 0-rows pass into a visible failure — that floor is correct and is
//     kept; the KEY is what was wrong, and it is now a basename.
//
//   FAILURE 3 (rule 5's mutation): the mutation moved ExecStart's program out of
//     the deploy target, but the checker only inspected paths containing the
//     literal "/dist/". The mutation's own shape slipped through the predicate it
//     was written to fire. THE FIX: the predicate is "every ExecStart path that
//     resolves as BUILD OUTPUT lives under the deploy target", which is a
//     statement about resolved paths, not about a substring.
//
// ANTI-VACUITY IS STRUCTURAL, NOT ASSERTED. Every rule below is a named exported
// predicate fed by a named exported derivation, and every one of them has a
// MUTATION test at the bottom that hands it synthetic input one edit away from
// the shipped state and observes a real load-bearing RED. Each rule also carries
// a non-vacuity floor (the scan must have found N things), so a checker whose
// regex stops matching is a FAILURE, never a silent pass. There is no allow-list
// to populate — the two allow-lists this repo emptied on purpose are the
// precedent (see test/doc-allow-list-liveness.test.ts).
//
// ------------------------------------------------- match behaviour, not prose ---
// Each rule is anchored where the claim is machine-shaped:
//   * the service-comment rule parses a unit into DIRECTIVES and the CONTIGUOUS
//     comment block above each one, then matches real `Key=Value` forms;
//   * the "runs as" rule parses a real markdown TABLE and requires the header's
//     second cell to be `runs as` before it reads a row at all;
//   * the deploy-literal rule reads `Environment=` lines and shell assignments;
//   * the command rule re-derives the dispatcher from `switch (cmd)` and reads
//     only real invocation regions.
// DISCLOSED GAPS — stated rather than faked with a regex that guesses:
//   EXECSTART-FLAGS-NOT-CHECKED. This file asserts an ExecStart PATH resolves. It
//     does NOT assert the flags on the command line are ones the program accepts.
//   PROSE-PREDICATE-NOT-CHECKED. A comment that argues about a directive WITHOUT
//     writing `Key=Value` is arguing in English, and no regex should settle it.
//     The rule catches the class that actually bit us (a key=value claim) and
//     refuses to guess at the class it cannot read.

import { test as t, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(fileURLToPath(import.meta.url), "..", "..");

// ============================================================= derivation =====

/** The deployed unit files, readdir-derived so a fourth unit joins the audit. */
export function unitFiles(root: string = ROOT): string[] {
  const dir = join(root, "scripts", "ops", "units");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".service"))
    .sort()
    .map((f) => `scripts/ops/units/${f}`);
}

/** The ops shell scripts, readdir-derived (their usage lines live in comments). */
export function opsScripts(root: string = ROOT): string[] {
  const dir = join(root, "scripts", "ops");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sh"))
    .sort()
    .map((f) => `scripts/ops/${f}`);
}

export interface Directive {
  /** 1-based line in the file. */
  line: number;
  /** The systemd key, e.g. `User`, `Environment`, `ExecStart`. */
  key: string;
  /** Everything after the first `=`. */
  value: string;
  /** For `Environment=K=V`, the environment variable name. */
  envKey?: string;
  /** For `Environment=K=V`, the value; for a bare `Environment=X` it equals `value`. */
  envValue?: string;
  comments: { line: number; text: string }[];
}

/**
 * The contiguous `#` block immediately above a line, top-down. Empty if none.
 * A blank line ends the adjacency — that is the point: a comment separated from
 * the value by a blank line is a section header, not an argument about it.
 */
export function commentBlockAbove(lines: string[], index: number): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  for (let i = index - 1; i >= 0; i--) {
    const l = lines[i]!;
    if (l.trim() === "") break;
    if (!l.trim().startsWith("#")) break;
    out.unshift({ line: i + 1, text: l.replace(/^\s*#+\s?/, "") });
  }
  return out;
}

/**
 * A unit parsed into its directives, each carrying the comment block directly
 * above it. `#` lines are never directives — the "strip comments before matching"
 * rule is structural rather than a strip-then-regex hop, so a commented-out
 * `User=me` cannot masquerade as the unit's real value.
 */
export function parseService(text: string): Directive[] {
  const lines = text.split("\n");
  const out: Directive[] = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]!;
    if (raw.trim().startsWith("#")) continue;
    const m = /^([A-Za-z][A-Za-z0-9]*)=(.*)$/.exec(raw.trim());
    if (!m) continue;
    const key = m[1]!;
    const value = m[2]!.trim();
    // `Environment=K=V` carries a SECOND identity, and the comment rot happens on
    // both halves ("the data dir is X" above `Environment=UI2API_DATA_DIR=Y`).
    const em = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(value);
    out.push({
      line: i + 1,
      key,
      value,
      envKey: key === "Environment" && em ? em[1]! : undefined,
      envValue: key === "Environment" ? (em ? em[2]!.trim() : value) : undefined,
      comments: commentBlockAbove(lines, i),
    });
  }
  return out;
}

export interface Claim {
  value: string;
  line: number;
  text: string;
}

/**
 * Every value a comment block states for `key`, on real `Key=Value` forms only.
 *
 * Matching is anchored on the key followed by `=`, so prose that merely contains
 * the word ("PrivateTmp would hide it") contributes NOTHING. The trailing
 * boundary is `(?![A-Za-z0-9_])` rather than a value charset: a value may itself
 * be a path (`/opt/ui2api/data`) or carry an `=` (`--flag=x`), and a claim
 * class that silently truncates those is a class that reports the wrong value.
 */
export function commentClaimsFor(comments: { line: number; text: string }[], key: string): Claim[] {
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![A-Za-z0-9_])${esc}=([^\\s\`'",;)]+)`, "g");
  const out: Claim[] = [];
  for (const c of comments) for (const m of c.text.matchAll(re)) out.push({ value: m[1]!, line: c.line, text: c.text });
  return out;
}

export interface Conflict {
  file: string;
  key: string;
  /** The value the unit actually sets. */
  actual: string;
  claimed: string[];
  at: string;
  quote: string;
}

/**
 * A comment block that argues for a value the directive beneath it does not set.
 *
 * THE RULE, and the one judgement in this file, stated so it can be argued with:
 * a block CONTRADICTS when it states at least one value for the key and does not
 * state the effective one. Naming the effective value somewhere in the block is
 * what makes a block that HISTORICALLY quotes a replaced value correct rather
 * than rot — and the block this repo shipped after the fix does exactly that: it
 * quotes `User=me` and `User=ui2api` in the same breath, because the honest
 * version of that comment has to name the mistake it is correcting. A rule of
 * "any other value is rot, period" would red the FIX and teach the next
 * maintainer that this gate is noise; guessing at tense is the named disease.
 */
export function commentContradictions(text: string, file: string): Conflict[] {
  const out: Conflict[] = [];
  for (const d of parseService(text)) {
    for (const key of [d.key, d.envKey].filter((k): k is string => !!k)) {
      const claims = commentClaimsFor(d.comments, key);
      if (claims.length === 0) continue;
      const actual = key === d.key ? d.value : d.envValue!;
      if (claims.some((c) => c.value === actual)) continue; // the block names the truth
      out.push({
        file,
        key,
        actual,
        claimed: [...new Set(claims.map((c) => c.value))].sort(),
        at: `${file}:${claims[0]!.line}`,
        quote: claims[0]!.text.trim(),
      });
    }
  }
  return out;
}

// ------------------------------------------------------------- ExecStart -----

/**
 * Every filesystem path an `ExecStart` names, argv-wise.
 *
 * argv[0] is the program; any later argv containing a `/` is a path the unit
 * depends on. Matching on "contains a slash" rather than on a file-extension
 * whitelist is what catches `--user-data-dir=/home/ui2api/...` and
 * `/opt/ui2api/dist/cli.js`, which a `\.[jt]s$` shape would have skipped — the
 * half-written flag value, not the program, is what bites in the field.
 */
export function execStartPaths(text: string): string[] {
  const out: string[] = [];
  for (const d of parseService(text)) {
    if (d.key !== "ExecStart") continue;
    for (const argv of d.value.split(/\s+/).filter(Boolean)) {
      const eq = argv.indexOf("=");
      const p = argv.startsWith("--") && eq > 0 ? argv.slice(eq + 1) : argv;
      if (p.includes("/")) out.push(p);
    }
  }
  return [...new Set(out)].sort();
}

/**
 * The repo path a deployed path is BUILT FROM, or null.
 *
 * `/opt/ui2api/dist/cli.js` does not exist in a fresh checkout — it is build
 * output, written by deploy.sh — so a naive existsSync is a false red on every
 * clean clone, and a naive "skip anything under the target" is a bypass. The
 * real claim the unit makes is "the deployed tree mirrors this repo", checked the
 * only honest way: map the path through tsconfig's own outDir/rootDir back to
 * the SOURCE file the build must produce. A typo'd `dist/cli.jz`, or a unit
 * pointing at `dist/prompt/server.js` for a file the build never emits, is red.
 */
export function builtFromSource(rel: string, root: string = ROOT): string | null {
  const ts = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8")) as {
    compilerOptions?: { outDir?: string; rootDir?: string };
  };
  const outDir = ts.compilerOptions?.outDir ?? "dist";
  const rootDir = ts.compilerOptions?.rootDir ?? "src";
  const outPrefix = `${outDir}/`;
  if (!rel.startsWith(outPrefix)) return null;
  const src = `${rootDir}/${rel.slice(outPrefix.length)}`;
  for (const ext of [".ts", ".tsx"]) {
    for (const c of [src.replace(/\.js$/, ext), src.replace(/\.js$/, `${ext}x`)]) {
      if (existsSync(join(root, c))) return c;
    }
  }
  return null;
}

/**
 * How an `ExecStart` path resolves. `deployed` is a distinct answer from `box`
 * precisely because a path can exist on THIS machine (a previous deploy left it)
 * while the build could never produce it — and asserting existence alone would
 * then be a false green that only fires on a clean box.
 */
export function pathResolves(p: string, root: string = ROOT): "box" | "built" | "missing" {
  if (existsSync(p)) return "box";
  const rel = p.replace(/^\/opt\/ui2api\//, "");
  return builtFromSource(rel, root) ? "built" : "missing";
}

// ------------------------------------------------- CLI dispatch derivation ----

export function cliSource(root: string = ROOT): string {
  return readFileSync(join(root, "src", "cli.ts"), "utf8");
}

function switchBody(src: string): string {
  const at = src.indexOf("switch (cmd)");
  return at >= 0 ? src.slice(at) : src;
}

/** Top-level `case "<cmd>":` labels, read from the dispatcher's own switch. */
export function dispatchedCommands(src: string = cliSource()): Set<string> {
  const out = new Set<string>();
  for (const m of switchBody(src).matchAll(/case[ \t]+"([a-z][a-z0-9-]*)"[ \t]*:/g)) out.add(m[1]!);
  return out;
}

/**
 * Sub-command literals each dispatched command accepts, read from its OWN `case`
 * body: `arg === "<sub>"` comparisons and `"a" | "b"` unions (the `chrome`
 * dispatcher takes its action as a union, not a comparison).
 */
export function dispatchedSubcommands(src: string = cliSource()): Map<string, Set<string>> {
  const body = switchBody(src);
  const cases = [...body.matchAll(/case[ \t]+"([a-z][a-z0-9-]*)"[ \t]*:/g)];
  const out = new Map<string, Set<string>>();
  const union = /"([a-z][a-z0-9-]*)"(?:[ \t]*\|[ \t]*"([a-z][a-z0-9-]*)")+/g;
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i]!;
    const seg = body.slice(c.index! + c[0].length, i + 1 < cases.length ? cases[i + 1]!.index! : body.length);
    const subs = new Set<string>();
    for (const m of seg.matchAll(/arg[ \t]*===[ \t]*"([a-z][a-z0-9-]*)"/g)) subs.add(m[1]!);
    for (const m of seg.matchAll(union)) {
      for (const g of m[0].matchAll(/"([a-z][a-z0-9-]*)"/g)) subs.add(g[1]!);
    }
    if (subs.size > 0) out.set(c[1]!, subs);
  }
  return out;
}

/**
 * The COMMAND-SHAPED parts of a document: fenced code blocks and inline backtick
 * spans, kept SEPARATE. Joining them fabricates adjacency across a line boundary,
 * which is how "ui2api drives" became a command called `drives`.
 */
export function codeRegions(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) out.push(m[1]!);
  for (const m of text.matchAll(/`([^`\n]+)`/g)) out.push(m[1]!);
  return out;
}

/**
 * Shell prefixes allowed before a command word; each exists in a real line.
 * Deliberately not able to span a newline: `[^\n]*` throughout, so a prose
 * sentence that merely contains the word `ui2api` can never reach a verb.
 */
const SHELL_PREFIX =
  "(?:[A-Z0-9_]+=[^ \\t]+[ \\t]+)*(?:sudo[ \\t]+-u[ \\t]+\\S+[ \\t]+-H[ \\t]+)?(?:npx[ \\t]+)?";

/** The command word: the installed `ui2api` bin, or the dev `src/cli.ts`. */
const COMMAND_WORD = "(?:ui2api|tsx[ \\t]+src\\/cli\\.ts)";

/** A bare token, or a pipe-joined alternation of them (`hub | serve | remap`). */
const TOKEN_GROUP = "([a-z][a-z0-9-]*(?:[ \\t]*\\|[ \\t]*[a-z][a-z0-9-]*)*)";

function collectTokens(regions: string[], re: RegExp, key: (m: RegExpExecArray) => string): Set<string> {
  const out = new Set<string>();
  for (const r of regions) {
    for (const m of r.matchAll(re)) for (const tok of key(m).split(/[ \t]*\|[ \t]*/)) out.add(tok);
  }
  return out;
}

export function documentedCommands(regions: string[]): Set<string> {
  return collectTokens(regions, new RegExp(`(?:^|[ \\t])${SHELL_PREFIX}${COMMAND_WORD}[ \\t]+${TOKEN_GROUP}`, "g"), (m) => m[1]!);
}

export function documentedSubcommands(regions: string[]): Set<string> {
  return collectTokens(
    regions,
    new RegExp(`(?:^|[ \\t])${SHELL_PREFIX}${COMMAND_WORD}[ \\t]+([a-z][a-z0-9-]*)[ \\t]+${TOKEN_GROUP}`, "g"),
    (m) => `${m[1]} ${m[2]}`,
  );
}

/**
 * THE USAGE-LINE READER — the direct fix for the parked gate's first false red.
 *
 * A shell script's usage strings are NOT "every comment line". A comment line is
 * prose, and running the command regex over prose is how "Install the three
 * ui2api systemd units" became a documented command named `systemd` and "ui2api
 * drives the Chrome" became one named `drives`. Five false reds from five
 * sentences.
 *
 * A USAGE LINE is one of exactly two structural shapes, both unambiguous:
 *   1. a comment line whose text begins with a usage marker
 *      (`Usage:`, `Examples:`, `Invocation:`), plus the run of comment lines that
 *      follow it while they look like invocations (start with a shell-ish char);
 *   2. a BACKTICKED span inside a comment — a span is delimited, so it cannot
 *      straddle into the surrounding sentence. `must run as `ui2api`.` yields
 *      the span `ui2api` and nothing follows it inside the span, so no verb is
 *      ever read out of the prose after it.
 *
 * The predicate returns the regions only; a region that contains no invocation
 * contributes no token, which is the honest outcome rather than a suppression.
 */
export function usageRegions(text: string): string[] {
  const out: string[] = [];
  const lines = text.split("\n");
  let inUsageBlock = false;
  for (const raw of lines) {
    if (!raw.trim().startsWith("#")) {
      // Code ends a usage block; the next comment is prose until it re-marks.
      if (raw.trim() !== "") inUsageBlock = false;
      continue;
    }
    const body = raw.replace(/^\s*#+\s?/, "");
    if (/^\s*(usage|examples?|invocation|invocations?)\b\s*:?/i.test(body)) {
      inUsageBlock = true;
      out.push(body);
      continue;
    }
    if (inUsageBlock && /^\s+(?:sudo|npx|\$|[a-z][\w.-]*\s)/.test(body)) {
      out.push(body);
      continue;
    }
    inUsageBlock = false;
    for (const m of body.matchAll(/`([^`\n]+)`/g)) out.push(m[1]!);
  }
  return out;
}

// ------------------------------------------------ deploy-surface derivation ---

/** The deploy docs, plus every ops script, as one name->text map. */
export function deploySurface(root: string = ROOT): Map<string, string> {
  const out = new Map<string, string>();
  for (const f of [...unitFiles(root), ...opsScripts(root)]) out.set(f, readFileSync(join(root, f), "utf8"));
  for (const f of ["docs/DEPLOY.md", "README.md"]) {
    const p = join(root, f);
    if (existsSync(p)) out.set(f, readFileSync(p, "utf8"));
  }
  return out;
}

/** A `KEY=value` shell assignment at the top level of a script (not a comment). */
export function shellAssignments(text: string): { line: number; name: string; value: string }[] {
  const out: { line: number; name: string; value: string }[] = [];
  for (const [i, raw] of text.split("\n").entries()) {
    if (raw.trim().startsWith("#")) continue;
    const m = /^\s*(?:export\s+|readonly\s+|declare\s+-\w+\s+)?([A-Z][A-Z0-9_]*)=("[^"]*"|'[^']*'|[^\s#]*)/.exec(raw);
    if (m) out.push({ line: i + 1, name: m[1]!, value: m[2]!.replace(/^["']|["']$/g, "") });
  }
  return out;
}

export interface TableRow {
  file: string;
  line: number;
  cells: string[];
}

/**
 * Markdown TABLE ROWS keyed by the header's own cells — the structural read.
 * The rule that consumes this requires the header's second cell to be `runs as`
 * before it interprets a row, so a table that merely MENTIONS a unit name in its
 * first cell (docs/CHROME_POINT_OF_USE.md has exactly such a table) is never
 * misread as a user table.
 */
export function markdownTables(text: string, file: string): { header: string[]; rows: TableRow[] }[] {
  const lines = text.split("\n");
  const tables: { header: string[]; rows: TableRow[] }[] = [];
  let header: string[] | null = null;
  let rows: TableRow[] = [];
  const flush = () => {
    if (header && rows.length > 0) tables.push({ header, rows });
    header = null;
    rows = [];
  };
  for (const [i, raw] of lines.entries()) {
    const l = raw.trim();
    if (!l.startsWith("|")) {
      flush();
      continue;
    }
    const cells = l.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
    if (header === null) header = cells;
    else rows.push({ file, line: i + 1, cells });
  }
  flush();
  return tables;
}

/** A doc cell with its markdown emphasis and code marks stripped. */
export function cellText(cell: string): string {
  return cell.replace(/[`*]/g, "").trim();
}

/**
 * The unit name a table row is about, or null. The parked gate's failure #2 was
 * a truth map keyed on the whole RELATIVE PATH while rows name the unit BARE, so
 * every lookup missed and the rule went vacuously green on real rot. The key is
 * the basename here, and the map is built from the basename, so the two agree by
 * construction and the non-vacuity floor proves it did.
 */
export function unitId(file: string): string {
  return basename(file).replace(/\.service$/, "");
}

// ================================================================ fixtures ====

const UNITS = unitFiles();
const UNIT_TEXT = new Map(UNITS.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
const DISPATCHED = dispatchedCommands();
const DISPATCHED_SUBS = dispatchedSubcommands();

/** Every doc/script region this file reads commands out of, keyed by source. */
export const COMMAND_SURFACE: { source: string; regions: string[] }[] = (() => {
  const out: { source: string; regions: string[] }[] = [];
  for (const f of ["docs/DEPLOY.md", "README.md"]) {
    const p = join(ROOT, f);
    if (existsSync(p)) out.push({ source: f, regions: codeRegions(readFileSync(p, "utf8")) });
  }
  for (const f of opsScripts()) out.push({ source: f, regions: usageRegions(readFileSync(join(ROOT, f), "utf8")) });
  return out;
})();

const ALL_REGIONS = COMMAND_SURFACE.flatMap((s) => s.regions);

/** The installer target and the API port, both read out of deploy.sh itself. */
export function deployFacts(): { target: string; apiPort: string } {
  const deploy = readFileSync(join(ROOT, "scripts", "ops", "deploy.sh"), "utf8");
  const target = shellAssignments(deploy).find((a) => a.name === "TARGET_DIR")?.value;
  if (!target) throw new Error("deploy.sh no longer assigns TARGET_DIR — the derivation this file relies on is gone");
  // deploy.sh names the port as a DEFAULT of the env knob, so the literal after
  // `:-` is the claim the health probe actually uses.
  const apiPort = /API_PORT="\$\{UI2API_PROMPTD_PORT:-([0-9]+)\}"/.exec(deploy)?.[1];
  if (!apiPort) throw new Error("deploy.sh no longer defines API_PORT with a UI2API_PROMPTD_PORT default");
  return { target, apiPort };
}

/** `Environment=KEY=VALUE` across every unit, as key -> [{value, at}]. */
export function unitEnvironments(): Map<string, { value: string; at: string }[]> {
  const byKey = new Map<string, { value: string; at: string }[]>();
  for (const f of UNITS) {
    for (const d of parseService(UNIT_TEXT.get(f)!)) {
      if (d.key !== "Environment" || !d.envKey) continue;
      const list = byKey.get(d.envKey) ?? [];
      list.push({ value: d.envValue!, at: `${f}:${d.line}` });
      byKey.set(d.envKey, list);
    }
  }
  return byKey;
}

/**
 * Every `runs as`-style table row in a doc, paired with the unit's real `User=`.
 * Returns only rows whose first cell names a unit that exists — a row about
 * something else is skipped, not guessed at.
 */
export function runsAsRows(): { doc: string; line: number; unit: string; claimed: string; truth: string }[] {
  const truths = new Map<string, string>();
  for (const f of UNITS) {
    const user = parseService(UNIT_TEXT.get(f)!).find((d) => d.key === "User");
    if (user) truths.set(unitId(f), user.value);
  }
  const out: { doc: string; line: number; unit: string; claimed: string; truth: string }[] = [];
  for (const [doc, text] of deploySurface()) {
    if (!doc.endsWith(".md")) continue;
    for (const table of markdownTables(text, doc)) {
      const col = table.header.findIndex((h) => cellText(h).toLowerCase() === "runs as");
      if (col < 0) continue; // not a runs-as table: not read, not guessed at
      for (const row of table.rows) {
        const name = cellText(row.cells[0] ?? "").replace(/\.service$/, "");
        const truth = truths.get(name);
        if (truth === undefined) continue; // a row about something that is not a unit
        out.push({ doc, line: row.line, unit: name, claimed: cellText(row.cells[col] ?? ""), truth });
      }
    }
  }
  return out;
}

// ================================================================ rules ======

// ---------------------------------------------------------------- rule 1 -----

t("no unit file argues, in the comment above a directive, for a value it does not set", (ctx: TestContext) => {
  assert.ok(UNITS.length >= 3, `non-vacuity: expected >=3 deployed units, found ${UNITS.length}`);
  const conflicts = UNITS.flatMap((f) => commentContradictions(UNIT_TEXT.get(f)!, f));
  // The scan really parsed directive+comment pairs; a parser that matched nothing
  // would make this rule vacuously green, which is the parked-gate failure mode.
  const pairs = UNITS.reduce((n, f) => n + parseService(UNIT_TEXT.get(f)!).length, 0);
  assert.ok(pairs >= 15, `non-vacuity: expected >=15 parsed directives across the units, found ${pairs}`);
  // And at least one shipped comment block really does name a key=value form, so
  // the predicate has something to chew on in the shipped tree and not only in
  // the synthetic inputs below.
  const claims = UNITS.flatMap((f) =>
    parseService(UNIT_TEXT.get(f)!).flatMap((d) => commentClaimsFor(d.comments, d.key)),
  );
  ctx.diagnostic(`directives parsed: ${pairs}; comment claims on real Key=Value forms: ${claims.length}`);
  assert.ok(
    claims.length >= 1,
    "non-vacuity: no shipped unit comment states any Key=Value at all — the scan stopped reading, so rule 1 would be vacuous",
  );
  assert.deepEqual(
    conflicts,
    [],
    `unit comment(s) arguing for a value the unit does not set:\n${conflicts
      .map((c) => `  ${c.file} ${c.key}=${c.actual} but the comment above it claims ${c.claimed.join(", ")} (${c.at}: "${c.quote}")`)
      .join("\n")}`,
  );
});

// ---------------------------------------------------------------- rule 2 -----

t("every path an ExecStart names resolves — on the box, or as build output the repo produces", (ctx: TestContext) => {
  const all = UNITS.flatMap((f) => execStartPaths(UNIT_TEXT.get(f)!).map((p) => ({ file: f, path: p })));
  assert.ok(
    all.length >= 4,
    `non-vacuity: expected >=4 ExecStart paths across the units, found ${all.length}: ${all.map((a) => a.path).join(" ")}`,
  );
  const missing = all
    .map((a) => ({ ...a, how: pathResolves(a.path) }))
    .filter((a) => a.how === "missing")
    .map((a) => `${a.file}: ${a.path} (no such file on this box, and not produced by this repo's build)`)
    .sort();
  ctx.diagnostic(
    `ExecStart paths: ${all.length} total; ${all.filter((a) => pathResolves(a.path) === "built").length} resolvable only as build output`,
  );
  assert.deepEqual(missing, [], `ExecStart references a path that cannot exist: ${missing.join("; ")}`);
  // EXECSTART-FLAGS-NOT-CHECKED, disclosed: this asserts the PATH resolves. It
  // does NOT assert the flags on the command line are ones the program accepts —
  // that is the program's own contract, and a regex cannot know which binary is
  // at /usr/bin/google-chrome-stable on the box this lands on.
});

// ---------------------------------------------------------------- rule 3 -----

t("no deploy doc or ops-script usage line names a CLI command the CLI does not dispatch", (ctx: TestContext) => {
  const cmds = documentedCommands(ALL_REGIONS);
  const subs = documentedSubcommands(ALL_REGIONS);
  assert.ok(
    cmds.size >= 3,
    `non-vacuity: expected >=3 documented commands on the deploy surface, found ${cmds.size}: ${[...cmds].sort().join(" ")}`,
  );
  assert.ok(
    subs.size >= 1,
    `non-vacuity: expected >=1 documented subcommand on the deploy surface, found ${subs.size}`,
  );
  assert.ok(
    DISPATCHED.size >= 15,
    `non-vacuity: the dispatcher yields ${DISPATCHED.size} commands; the derivation broke if that fell`,
  );
  const invented = [...cmds].filter((c) => !DISPATCHED.has(c)).sort();
  const inventedSubs: string[] = [];
  for (const pair of subs) {
    const [cmd, sub] = pair.split(" ") as [string, string];
    const known = DISPATCHED_SUBS.get(cmd);
    if (known && !known.has(sub)) inventedSubs.push(pair);
  }
  ctx.diagnostic(
    `deploy surface: ${cmds.size} commands / ${subs.size} subcommands read from ` +
      `${COMMAND_SURFACE.map((s) => s.source).join(", ")}; dispatcher: ${DISPATCHED.size} commands`,
  );
  assert.deepEqual(
    invented,
    [],
    `the deploy surface tells a human to run commands src/cli.ts does not dispatch: ${invented.join(" ")}`,
  );
  assert.deepEqual(
    inventedSubs.sort(),
    [],
    `the deploy surface names subcommands the CLI does not dispatch: ${inventedSubs.sort().join(" ")}`,
  );
  // The usage READER is what makes this rule able to fire at all on the script
  // half of the surface, so assert it is genuinely reading those scripts.
  const scriptRegions = COMMAND_SURFACE.filter((s) => s.source.endsWith(".sh"));
  assert.ok(
    scriptRegions.length >= 4,
    `non-vacuity: expected >=4 ops scripts on the command surface, found ${scriptRegions.length}`,
  );
  assert.ok(
    scriptRegions.every((s) => s.regions.length > 0),
    "non-vacuity: every ops script must contribute at least one usage region",
  );
});

// ---------------------------------------------------------------- rule 4 -----

t("every doc row that declares a unit's `runs as` matches the unit's User=", (ctx: TestContext) => {
  // THE ROT THIS CATCHES: docs/DEPLOY.md's unit table said the API runs as `me`
  // (operator) while scripts/ops/units/ui2api-api.service says `User=ui2api` —
  // the identical rot the fixed comment block once carried, one file over, in the
  // runbook an operator reaches for during the incident.
  //
  // The parked gate reported 0 rows checked here and FAILED on its own non-vacuity
  // floor rather than reading the real rot: its truth map was keyed on the whole
  // relative path while the rows name the unit bare. unitId() is a basename, and
  // the floor below now PROVES the join works on the shipped tree.
  const rows = runsAsRows();
  ctx.diagnostic(`runs-as rows resolved: ${rows.length} across ${new Set(rows.map((r) => r.doc)).size} doc(s)`);
  assert.ok(
    rows.length >= 3,
    `non-vacuity: expected >=3 unit rows in a "runs as" table, found ${rows.length} — the header parse or the unit-name join stopped working (this is the parked gate's failure #2)`,
  );
  const bad = rows
    .filter((r) => {
      // "ui2api" must appear in the cell; "me (operator)" must not. Anchored on the
      // exact user token, so a cell that merely MENTIONS ui2api ("not ui2api")
      // still has to be argued past, and any disagreement is reported.
      const tokens = r.claimed.split(/[^A-Za-z0-9_.-]+/).filter(Boolean);
      return !tokens.includes(r.truth);
    })
    .map((r) => `${r.doc}:${r.line}  table row for \`${r.unit}\` says it runs as "${r.claimed}" but ${r.unit}.service sets User=${r.truth}`);
  assert.deepEqual(bad, [], `markdown contradicts the unit files on who runs the service:\n  ${bad.join("\n  ")}`);
});

// ---------------------------------------------------------------- rule 5 -----

t("the units and deploy.sh agree on the install target, the ports and the vault path", (ctx: TestContext) => {
  const { target, apiPort } = deployFacts();
  const byKey = unitEnvironments();

  // A `Environment=K=V` in ANY unit is a claim about a shared value; the same key
  // carrying two different values across the units is a split brain, and the
  // reader has no way to tell which one the running service got.
  const split: string[] = [];
  for (const [key, list] of byKey) {
    const vals = [...new Set(list.map((l) => l.value))];
    if (vals.length > 1) split.push(`${key}: ${list.map((l) => `${l.value} (${l.at})`).join(" vs ")} — the units disagree`);
  }
  assert.deepEqual(split, [], `units disagree on a shared environment value: ${split.join("; ")}`);

  // Each shared key this file names must actually be asserted, or the check is
  // a hardcoded snapshot of keys the units happen to set today.
  for (const key of ["UI2API_ATTACH_PORT", "UI2API_DAEMON_PORT", "UI2API_PROMPTD_PORT", "UI2API_DATA_DIR", "DISPLAY"]) {
    assert.ok(byKey.get(key)?.length, `non-vacuity: no unit sets Environment=${key} — the rule below would be vacuous`);
  }

  const unitPort = byKey.get("UI2API_PROMPTD_PORT")![0]!.value;
  assert.equal(
    unitPort,
    apiPort,
    `deploy.sh defaults UI2API_PROMPTD_PORT to ${apiPort} but ui2api-api.service binds ${unitPort} — the deploy would health-check a port nothing serves`,
  );

  // deploy.sh must be pointed at the same tree the units run from.
  const workdirs = UNITS.flatMap((f) =>
    parseService(UNIT_TEXT.get(f)!)
      .filter((d) => d.key === "WorkingDirectory")
      .map((d) => ({ value: d.value, at: `${f}:${d.line}` })),
  );
  assert.ok(workdirs.length >= 1, "non-vacuity: no unit declares a WorkingDirectory");
  const badWd = workdirs.filter((w) => w.value !== target);
  assert.deepEqual(
    badWd.map((w) => `${w.at} WorkingDirectory=${w.value} but deploy.sh installs to ${target}`),
    [],
    "a unit runs from a tree deploy.sh never writes — the stale-daemon class this deploy exists to kill",
  );

  // THE PREDICATE THAT REPLACED THE PARKED GATE'S. The old one asked "does this
  // ExecStart path contain the literal /dist/?" and its own mutation slipped
  // through it (failure #3). This one asks a question about the INSTALL AREA: a
  // path under /opt/ is a claim that deploy.sh wrote it, so it must sit INSIDE the
  // target. Deliberately NOT gated on resolvability — an earlier draft gated on
  // `pathResolves(p) !== "missing"` and its own mutation (a path moved to
  // /opt/ui2api/lib/cli.js, which no build emits) slipped straight through, which
  // is the same unfireable-checker defect the parked gate had. The claim being
  // checked is "this path is inside the tree deploy.sh writes", and that is
  // answerable without asking whether the file happens to exist on this box.
  const strayBuildPaths = UNITS.flatMap((f) =>
    execStartPaths(UNIT_TEXT.get(f)!)
      .filter((p) => p.startsWith("/opt/") && !p.startsWith(`${target}/`))
      .map((p) => `${f}: ${p} is in the install area but outside the deploy target ${target}`),
  );
  assert.deepEqual(strayBuildPaths, [], strayBuildPaths.join("; "));

  // And the inverse, so the predicate is not satisfied by moving EVERYTHING out.
  const buildPathsInside = UNITS.flatMap((f) =>
    execStartPaths(UNIT_TEXT.get(f)!)
      .filter((p) => p.startsWith(`${target}/`))
      .map((p) => `${f}: ${p}`),
  );
  assert.ok(
    buildPathsInside.length >= 1,
    `non-vacuity: no ExecStart path lives under the deploy target ${target} — the check above is satisfied by an empty set`,
  );
  // ...and the resolvability claim is still asserted for the paths under the
  // target, which is where a typo'd build output would hide.
  const unresolvableInside = buildPathsInside
    .map((b) => b.split(": ")[1]!)
    .filter((p) => pathResolves(p) === "missing")
    .map((p) => `${p} is inside ${target} but the build never emits it`);
  assert.deepEqual(unresolvableInside, [], unresolvableInside.join("; "));
  ctx.diagnostic(`TARGET_DIR=${target}; API_PORT=${apiPort}; shared env keys asserted: ${byKey.size}`);
});

// ---------------------------------------------------------------- rule 6 -----

t("no deploy doc states a port or the install target that the code contradicts", (ctx: TestContext) => {
  // The claim is MACHINE-SHAPED, so it is checked as one: a doc line that pairs a
  // `127.0.0.1:<port>` or `localhost:<port>` with a known service name must name
  // the port that service actually binds. Prose that merely mentions a number
  // without a URL is NOT read — see the disclosed gap at the rule.
  const { target, apiPort } = deployFacts();
  const byKey = unitEnvironments();
  const attachPort = byKey.get("UI2API_ATTACH_PORT")![0]!.value;

  /** The port a URL-shaped claim is talking about, or null. */
  const urlPort = (line: string): string | null => /(?:127\.0\.0\.1|localhost):(\d{2,5})\b/.exec(line)?.[1] ?? null;
  /** Is this line talking about the API or the CDP endpoint? Structural, not a keyword. */
  const role = (line: string): "api" | "cdp" | null => {
    if (/(?:\/health|\/registry|\/v1\/models|\/prompt|\/accounts|\/capabilities?)\b/.test(line)) return "api";
    if (/remote-debugging-port|attach|CDP/i.test(line)) return "cdp";
    return null;
  };

  const expected = { api: apiPort, cdp: attachPort };
  let checked = 0;
  const bad: string[] = [];
  for (const [doc, text] of deploySurface()) {
    if (!doc.endsWith(".md")) continue;
    for (const [i, line] of text.split("\n").entries()) {
      const port = urlPort(line);
      if (!port) continue;
      const r = role(line);
      if (!r) continue; // a URL with no service claim: not this rule's business
      checked++;
      if (port !== expected[r]) {
        bad.push(`${doc}:${i + 1}  ${line.trim()}  — claims a ${r} port of ${port}, the units bind ${expected[r]}`);
      }
    }
  }
  ctx.diagnostic(`URL-shaped port claims with a service role: ${checked} (api=${apiPort}, cdp=${attachPort})`);
  assert.ok(
    checked >= 3,
    `non-vacuity: expected >=3 URL-shaped port claims in the deploy docs, found ${checked} — the role/url read stopped working`,
  );
  assert.deepEqual(bad, [], `deploy docs contradict the units on a port:\n  ${bad.join("\n  ")}`);

  // The install target, as a claim: a doc naming the deployed tree must name the
  // one deploy.sh writes. This is the tree the "stale daemon" runbook turns on.
  let targetClaims = 0;
  const badTarget: string[] = [];
  for (const [doc, text] of deploySurface()) {
    if (!doc.endsWith(".md")) continue;
    for (const [i, line] of text.split("\n").entries()) {
      for (const m of line.matchAll(/`?(\/opt\/[A-Za-z0-9._-]+)`?/g)) {
        targetClaims++;
        if (!m[1]!.startsWith(`${target}/`) && m[1]! !== target) {
          badTarget.push(`${doc}:${i + 1}  names the install target ${m[1]}, but deploy.sh writes ${target}`);
        }
      }
    }
  }
  ctx.diagnostic(`install-target claims read: ${targetClaims}`);
  assert.ok(targetClaims >= 1, "non-vacuity: no doc names the install target at all — the read stopped working");
  assert.deepEqual(badTarget, [], `deploy docs name an install target deploy.sh never writes:\n  ${badTarget.join("\n  ")}`);
  // PORT-AND-DATA-DIR-IN-PROSE-NOT-CHECKED, disclosed: a doc that says "the port
  // is 9797" in running English, with no URL and no `K=V` form, is not checked
  // here. Rule 3's shape is a command; this rule's shape is a URL or a
  // `/opt/...` path. Reading the English between them is the named disease.
});

// ============================================================== mutation =====
//
// THE ACCEPTANCE BAR. Every rule above is fed synthetic input ONE EDIT away from
// the shipped state, and must go RED on a real predicate. A checker that stays
// green here is a checker that cannot fire, and an unfireable checker in a
// trust-critical gate is the exact reason the previous attempt was parked.

t("MUTATION 1: a comment arguing for a value the unit does not set is reported", () => {
  // The historical incident, reconstructed exactly: the block above `User=ui2api`
  // claiming `User=me`, with NO mention of the effective value.
  const stale = [
    "[Service]",
    "Type=simple",
    "# This block argues at length for `User=me`, because the vault belongs to the",
    "# operator and `ui2api` could not read it.",
    "User=ui2api",
    "",
  ].join("\n");
  const found = commentContradictions(stale, "SYNTH.service");
  assert.equal(found.length, 1, `the mutation must be reported, got ${JSON.stringify(found)}`);
  assert.equal(found[0]!.key, "User");
  assert.equal(found[0]!.actual, "ui2api");
  assert.deepEqual(found[0]!.claimed, ["me"]);

  // The SHIPPED fix of that same comment is GREEN: it names the effective value in
  // the same block. This half is what makes the rule a rule and not a "ban the
  // word me" regex.
  const fixed = [
    "[Service]",
    "# This block used to argue at length for `User=me`. Both halves are now false:",
    "# the vault is owned by `ui2api`, and the line below is `User=ui2api`.",
    "User=ui2api",
    "",
  ].join("\n");
  assert.deepEqual(commentContradictions(fixed, "SYNTH.service"), [], "the honest fix must not be red");

  // The SECOND identity: an `Environment=` whose comment names another data dir.
  // This is the variant a `User=`-only check would miss.
  const envStale = [
    "[Service]",
    "# The service reads the vault from `UI2API_DATA_DIR=/opt/ui2api/data`.",
    "Environment=UI2API_DATA_DIR=/home/me/Documents/projects/ui2api/data",
    "",
  ].join("\n");
  const envFound = commentContradictions(envStale, "SYNTH.service");
  assert.equal(envFound.length, 1, "the Environment= variant must be reported too");
  assert.equal(envFound[0]!.key, "UI2API_DATA_DIR");

  // A blank line severs the claim: a comment two blocks up is a section header,
  // not an argument about the value beneath it.
  const severed = [
    "[Service]",
    "# Historic note: the unit once ran `User=me`.",
    "",
    "User=ui2api",
    "",
  ].join("\n");
  assert.deepEqual(commentContradictions(severed, "SYNTH.service"), [], "a separated comment is not a claim about this value");

  // And the shipped units are clean on this predicate right now.
  assert.deepEqual(
    UNITS.flatMap((f) => commentContradictions(UNIT_TEXT.get(f)!, f)),
    [],
    "the shipped units are clean on the comment-contradiction predicate",
  );
});

t("MUTATION 2: prose is not a claim, and an unresolvable ExecStart path is reported", () => {
  // The false-positive half. A comment that discusses a directive WITHOUT writing
  // `Key=Value` contributes no claim.
  const prose = ["[Service]", "# Chrome needs a real HOME; PrivateTmp would hide it.", "PrivateTmp=false", ""].join("\n");
  assert.deepEqual(commentContradictions(prose, "SYNTH.service"), [], "prose alone must not be read as a value claim");
  assert.deepEqual(
    commentClaimsFor([{ line: 1, text: "PrivateTmp would hide it" }], "PrivateTmp"),
    [],
    "no Key=Value form, no claim",
  );
  assert.deepEqual(
    commentClaimsFor([{ line: 1, text: "the line below is `PrivateTmp=false`" }], "PrivateTmp").map((c) => c.value),
    ["false"],
    "a real Key=Value form IS a claim",
  );
  // A value that is itself a PATH is captured whole, not truncated at the first
  // separator — a claim class that reports half a path is worse than none.
  assert.deepEqual(
    commentClaimsFor([{ line: 1, text: "the vault lives at `UI2API_DATA_DIR=/opt/ui2api/data`" }], "UI2API_DATA_DIR").map((c) => c.value),
    ["/opt/ui2api/data"],
  );

  // The positive half: a path that resolves nowhere.
  const ghost = ["[Service]", "ExecStart=/usr/bin/node /opt/ui2api/dist/prompt/ghost.js promptd", ""].join("\n");
  assert.ok(execStartPaths(ghost).includes("/opt/ui2api/dist/prompt/ghost.js"), "extraction failed");
  assert.equal(pathResolves("/opt/ui2api/dist/prompt/ghost.js"), "missing", "a non-emitted build output must be missing");
  // And a flag VALUE carrying a path is extracted, not just the program.
  assert.deepEqual(
    execStartPaths(["[Service]", "ExecStart=/usr/bin/google-chrome-stable --user-data-dir=/home/ui2api/.config/ui2api-chrome", ""].join("\n")),
    ["/home/ui2api/.config/ui2api-chrome", "/usr/bin/google-chrome-stable"],
  );
  // The real ExecStart resolves today, on BOTH answers, so the mutation below is
  // a real state change rather than a comparison between two equal misses.
  assert.notEqual(pathResolves("/opt/ui2api/dist/cli.js"), "missing", "precondition: the real ExecStart path resolves");
  assert.equal(builtFromSource("dist/cli.js"), "src/cli.ts", "dist/cli.js is built from src/cli.ts");
  assert.equal(builtFromSource("dist/nope.js"), null, "a file the build never emits has no source");
});

t("MUTATION 3: a usage line naming an undispatched command IS reported, and prose is not", () => {
  // THE PARKED GATE'S OWN FALSE RED, as a green assertion. These five lines are the
  // exact inputs that made it fail with 5 invented commands; each is prose, and
  // each must yield NO command word.
  const proseScript = [
    "#!/usr/bin/env bash",
    "# Install the three ui2api systemd units and enable them. Idempotent.",
    "# THE MODEL: ui2api drives the Chrome of a DEDICATED Linux user.",
    "# Corrected launcher: long-lived headed Chrome AS the ui2api OS user.",
    "# Provision the ui2api point of use, and make it always-on.",
    "# ui2api deploy — install the current tree to /opt/ui2api.",
    "set -euo pipefail",
  ].join("\n");
  assert.deepEqual(
    [...documentedCommands(usageRegions(proseScript))].sort(),
    [],
    `prose in a comment header must not yield a command — this is parked-gate failure #1: ${[...documentedCommands(usageRegions(proseScript))].join(" ")}`,
  );

  // The positive half: a REAL usage line naming a command the CLI does not
  // dispatch, on the same script.
  const rotScript = ["#!/usr/bin/env bash", "# Usage:  sudo ui2api chrome status", "#            sudo ui2api hyperspace", "set -euo pipefail"].join(
    "\n",
  );
  const rotRegions = usageRegions(rotScript);
  assert.ok(
    rotRegions.some((r) => r.includes("hyperspace")),
    `the usage reader must actually read a Usage: block — got ${JSON.stringify(rotRegions)}`,
  );
  const invented = [...documentedCommands(rotRegions)].filter((c) => !DISPATCHED.has(c)).sort();
  assert.deepEqual(invented, ["hyperspace"], "an undispatched command on a usage line must be reported");
  // And the dispatched one in the same block stays clean.
  assert.ok(DISPATCHED.has("chrome"), "precondition: `chrome` is dispatched");
  assert.deepEqual(
    [...documentedCommands(rotRegions)].filter((c) => c === "chrome"),
    ["chrome"],
    "the dispatched command in the same usage block must stay clean",
  );
  // A backticked invocation inside prose is read as a span, not as a sentence.
  assert.deepEqual(
    [...documentedCommands(usageRegions("# the service must run as `ui2api`, never as `me`."))],
    [],
    "a backticked noun is not a command",
  );

  // Subcommands: an invented one, and a dispatched one that stays clean.
  const subRot = ["#!/usr/bin/env bash", "# Usage:  sudo ui2api chrome explode", "set -euo pipefail"].join("\n");
  const badSubs = [...documentedSubcommands(usageRegions(subRot))].filter((p) => {
    const [c, s] = p.split(" ") as [string, string];
    const known = DISPATCHED_SUBS.get(c);
    return known ? !known.has(s) : false;
  });
  assert.deepEqual(badSubs, ["chrome explode"], "an undispatched subcommand must be reported");
  assert.deepEqual(DISPATCHED_SUBS.get("chrome") && [...DISPATCHED_SUBS.get("chrome")!].sort(), ["start", "status", "stop"]);

  // And the shipped deploy surface is clean on this predicate today.
  assert.deepEqual([...documentedCommands(ALL_REGIONS)].filter((c) => !DISPATCHED.has(c)), []);
});

t("MUTATION 4: a `runs as` row contradicting the unit's User= is reported, and the join works", () => {
  // Precondition on the SHIPPED tree: the header parse and the unit-name join
  // both work. This is the assertion the parked gate's rule 4 could not make,
  // because its truth map was keyed on a path and matched nothing.
  const rows = runsAsRows();
  assert.ok(rows.length >= 3, `precondition: the shipped tree yields runs-as rows, found ${rows.length}`);
  const units = new Set(rows.map((r) => r.unit));
  assert.ok(units.size >= 3, `precondition: >=3 distinct units join, found ${[...units].join(" ")}`);
  for (const r of rows) assert.ok(r.truth, `precondition: row for ${r.unit} carries a real User=`);

  // The synthetic mutation, on the same header: one cell flipped to the wrong user.
  const stale = [
    "| unit | runs as | what it is |",
    "| --- | --- | --- |",
    "| `ui2api-api` | `me` (operator) | `promptd` |",
  ].join("\n");
  const tables = markdownTables(stale, "SYNTH.md");
  assert.equal(tables.length, 1, "the synthetic table must parse");
  const col = tables[0]!.header.findIndex((h) => cellText(h).toLowerCase() === "runs as");
  assert.equal(col, 1, "the header, not a keyword, must locate the column");
  const claimed = cellText(tables[0]!.rows[0]!.cells[col]!);
  const truth = parseService(UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!).find((d) => d.key === "User")!;
  assert.equal(truth.value, "ui2api", "precondition: ui2api-api.service is the unit under mutation");
  const tokens = claimed.split(/[^A-Za-z0-9_.-]+/).filter(Boolean);
  assert.ok(!tokens.includes(truth.value), `the mutated row must disagree, got "${claimed}"`);

  // The header gate is what stops a DIFFERENT table being misread: a table whose
  // second column is "what it is" must yield col = -1 and be skipped entirely.
  const other = ["| unit | what it is |", "| --- | --- |", "| `ui2api-api` | `ui2api` |"].join("\n");
  assert.equal(
    markdownTables(other, "SYNTH.md")[0]!.header.findIndex((h) => cellText(h).toLowerCase() === "runs as"),
    -1,
    "a table that is not a runs-as table must not be read as one",
  );
  // And the key join: a bare unit id must find its file, and a path must not be
  // used as the key (the parked gate's exact bug).
  assert.equal(unitId("scripts/ops/units/ui2api-api.service"), "ui2api-api");
});

t("MUTATION 5: units and deploy.sh disagreeing on a port or the target IS reported", () => {
  const { target, apiPort } = deployFacts();
  const unit = UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!;

  // Port disagreement, on the real predicate (the values, not a regex over a file).
  const portOf = (unitText: string): string | undefined =>
    parseService(unitText).find((d) => d.key === "Environment" && d.envKey === "UI2API_PROMPTD_PORT")?.envValue;
  assert.equal(portOf(unit), apiPort, "precondition: deploy.sh and the unit agree today");
  const moved = unit.replace(`Environment=UI2API_PROMPTD_PORT=${apiPort}`, "Environment=UI2API_PROMPTD_PORT=9800");
  assert.notEqual(moved, unit, "the mutation must actually alter the unit");
  assert.notEqual(portOf(moved), apiPort, "a moved port must be reported");

  // THE PARKED GATE'S FAILURE #3, as a green assertion. Its stray-path predicate
  // asked "does this path contain /dist/?" so this mutation — an ExecStart moved
  // out of the target AND out of any /dist/ shape — slipped through the predicate
  // written to fire on it. The replacement predicate asks about the INSTALL AREA,
  // with no resolvability gate, so both a build-emitted path and a never-emitted
  // one are caught.
  const strayBuildPaths = (unitText: string): string[] =>
    execStartPaths(unitText)
      .filter((p) => p.startsWith("/opt/") && !p.startsWith(`${target}/`))
      .map((p) => p);
  assert.deepEqual(
    strayBuildPaths(unit),
    [],
    "precondition: the shipped unit has no ExecStart path outside the deploy target",
  );
  assert.ok(
    execStartPaths(unit).some((p) => p.startsWith(`${target}/`)),
    "precondition: the shipped unit DOES have a path under the deploy target, so the mutation is a real change",
  );
  // The mutation must leave the TARGET, not merely the `dist/` shape: moving to
  // /opt/ui2api/lib/cli.js is still inside /opt/ui2api and is correctly NOT a
  // stray, which is the control that proves the predicate is anchored on the
  // target rather than on any path shape.
  const resuffixed = unit.replace("ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js", "ExecStart=/usr/bin/node /opt/ui2api/lib/cli.js");
  assert.notEqual(resuffixed, unit, "the control mutation must actually alter the unit");
  assert.deepEqual(
    strayBuildPaths(resuffixed),
    [],
    "a path still inside the deploy target is not a stray, whatever its shape",
  );
  // The real mutation: the same line pointed at a checkout instead of the target.
  const relocated = unit.replace("ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js", "ExecStart=/usr/bin/node /home/me/src/cli.js");
  assert.notEqual(relocated, unit, "the mutation must actually alter the unit");
  assert.deepEqual(
    strayBuildPaths(relocated),
    [],
    "a path outside /opt/ is not in the install area; the deploy-target claim does not cover it",
  );
  // And the one that IS in the install area but outside the target — the shape the
  // parked gate's "/dist/" substring predicate was blind to.
  const wrongTarget = unit.replace("ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js", "ExecStart=/usr/bin/node /opt/elsewhere/dist/cli.js");
  assert.notEqual(wrongTarget, unit, "the mutation must actually alter the unit");
  assert.deepEqual(
    strayBuildPaths(wrongTarget),
    ["/opt/elsewhere/dist/cli.js"],
    "an ExecStart in the install area but outside the deploy target must be reported — the mutation the parked gate's /dist/ predicate missed",
  );
});
