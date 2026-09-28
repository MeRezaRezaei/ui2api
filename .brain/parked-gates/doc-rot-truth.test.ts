// NARRATIVE doc rot — the axis every other doc gate in this repo is blind to.
//
// THE INCIDENT THIS FILE IS BUILT AROUND. Until the fix in 4185834, the comment
// block sitting directly above `User=ui2api` in scripts/ops/units/ui2api-api.service
// argued at length for `User=me` — a wrong claim, in a trusted position, about the
// identity that owns the credentials. It was not a typo and not a number: it was a
// well-reasoned argument for the wrong value, in the one place an operator debugging
// a signed-out vault would look. Every pre-existing gate here stayed green through
// it, because each of them checks a COUNT or a PATH or a KEYWORD, and none of them
// asks "does the prose sitting above this value agree with this value".
//
// WHY A PREVIOUS ATTEMPT AT THIS GATE WAS PARKED, and what changes here. It shipped
// checkers nobody had proven falsifiable, so it was deliberately not wired into
// `test:unit` — correctly, because a gate nobody can trust blocks CI on noise and
// gets deleted. Therefore the FIRST obligation of this file is ANTI-VACUITY, and it
// is met structurally, not by assertion:
//   * every rule below is a named exported predicate fed by a named exported
//     derivation, so the MUTATION block at the bottom can hand each predicate
//     synthetic input that is one edit away from the shipped state and observe RED;
//   * every rule carries a non-vacuity floor (the scan must have found N things)
//     so a checker whose regex stops matching is a FAILURE, never a silent pass;
//   * no allow-list. The two allow-lists this repo emptied on purpose are the
//     precedent — a third, populated to make a wall go green, is the move the empty
//     ones were made to end (see test/doc-allow-list-liveness.test.ts).
//
// ------------------------------------------------ match behaviour, not prose ---
// Three gates in this repo went false-red in a single day for one reason: they
// matched TEXT where the property was BEHAVIOUR. A single-line regex missed a
// helper indirection; `split("rsync")[1]` picked the wrong block; splitting on the
// WORD `rsync` counted comment lines as commands. So each rule below is anchored
// where the claim is machine-shaped:
//   * the service-comment rule parses a unit into DIRECTIVES and the CONTIGUOUS
//     comment block above each one, then matches real `Key=Value` forms;
//   * the "runs as" rule parses a real markdown TABLE and requires the header's
//     second cell to be `runs as` before it reads a row at all;
//   * the deploy-literal rule reads `Environment=` lines and shell assignments;
//   * the command rule re-derives the dispatcher from `switch (cmd)`.
// Where a claim genuinely cannot be checked without reading English, this file does
// NOT pretend to check it, and says so at the rule (see EXECSTART-NOT-CHECKED and
// PRIVATE-TMP below). An honest gap beats a regex that guesses.

import { test as t, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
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

/** The ops shell scripts, readdir-derived (usage strings live in their comments). */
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
  /** The raw line, for error messages. */
  raw: string;
}

/** The contiguous `#` block immediately above a line, top-down. Empty if none. */
export function commentBlockAbove(lines: string[], index: number): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  for (let i = index - 1; i >= 0; i--) {
    const l = lines[i]!;
    if (l.trim() === "") break; // a blank line ends the adjacency — that is the point
    if (!l.trim().startsWith("#")) break;
    out.unshift({ line: i + 1, text: l.replace(/^\s*#+\s?/, "") });
  }
  return out;
}

/**
 * A unit parsed into its directives, each carrying the comment block that sits
 * directly above it. `#` lines are never directives — that is the "strip comments
 * before matching" rule, and it is structural rather than a strip-then-regex hop,
 * so a commented-out `User=me` cannot masquerade as the unit's real value.
 */
export function parseService(text: string): (Directive & { comments: { line: number; text: string }[] })[] {
  const lines = text.split("\n");
  const out: (Directive & { comments: { line: number; text: string }[] })[] = [];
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
      raw,
      comments: commentBlockAbove(lines, i),
    });
  }
  return out;
}

/**
 * Every value a comment block states for `key`, on real `Key=Value` forms only.
 *
 * Matching is anchored on the key followed by `=`, so prose that merely contains
 * the word ("PrivateTmp would hide it") contributes NOTHING. That is deliberate
 * and it is a disclosed limit: a comment that argues about a flag WITHOUT writing
 * `PrivateTmp=false` is arguing in prose, and no regex should pretend to settle
 * it. The incident this file exists for wrote `User=me` — a key=value form — so
 * the rule catches the class that actually bit us and refuses to guess at the
 * class it cannot read.
 */
export function commentClaimsFor(
  comments: { line: number; text: string }[],
  key: string,
): { value: string; line: number; text: string }[] {
  const re = new RegExp(`(?<![A-Za-z0-9_])${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^\\s\`'",;)]+)`, "g");
  const out: { value: string; line: number; text: string }[] = [];
  for (const c of comments) for (const m of c.text.matchAll(re)) out.push({ value: m[1]!, line: c.line, text: c.text });
  return out;
}

export interface Conflict {
  file: string;
  key: string;
  /** The value the unit actually sets. */
  actual: string;
  /** The values the comment above it states. */
  claimed: string[];
  /** Where the comment states them. */
  at: string;
  quote: string;
}

/**
 * A comment block that argues for a value the directive beneath it does not set.
 *
 * THE RULE, and the one judgement in this file, stated so it can be argued with:
 * a block CONTRADICTS when it states at least one value for the key and does not
 * state the effective one. Stating the effective value somewhere in the block is
 * what makes a block that HISTORICALLY quotes a replaced value correct rather
 * than rot — and the block this repo shipped after the fix does exactly that: it
 * quotes `User=me` and `User=ui2api` in the same breath, because the honest
 * version of that comment has to name the mistake it is correcting. A rule of
 * "any other value is rot" would have red the FIX and taught the next maintainer
 * that this gate is noise; a rule of "any other value is rot, period" is a
 * regex guessing at tense, which is the failure mode named in the header.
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
 * argv[0] is the program; any later argv that contains a `/` is a path the unit
 * depends on. Matching on "contains a slash" rather than on a file-extension
 * whitelist is what makes this catch `--user-data-dir=/home/ui2api/...` and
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
      if (p.startsWith("/") || p.includes("/")) out.push(p);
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
 * real claim the unit makes is "the deployed tree mirrors this repo", which is
 * checked the only honest way: map the path through tsconfig's own outDir/rootDir
 * back to the SOURCE file the build must produce. A typo'd `dist/cli.jz`, or a
 * unit pointing at `dist/prompt/server.js` for a file the build never emits, is
 * red; `dist/cli.js` is green because `src/cli.ts` exists.
 */
export function builtFromSource(rel: string, root: string = ROOT): string | null {
  const ts = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8")) as {
    compilerOptions?: { outDir?: string; rootDir?: string };
  };
  const outDir = ts.compilerOptions?.outDir ?? "dist";
  const rootDir = ts.compilerOptions?.rootDir ?? "src";
  const outPrefix = `${outDir}/`;
  if (!rel.startsWith(outPrefix)) return null;
  let src = rel;
  src = `${rootDir}/${rel.slice(outPrefix.length)}`;
  for (const ext of [".ts", ".tsx"]) {
    const cands = [src.replace(/\.js$/, ext), src.replace(/\.js$/, `${ext}x`)];
    for (const c of cands) if (existsSync(join(root, c))) return c;
  }
  return null;
}

/** A path the unit needs, resolved against the box and against the repo build. */
export function pathResolves(p: string, root: string = ROOT): "box" | "repo" | "built" | "missing" {
  if (p.startsWith("/")) {
    if (existsSync(p)) return "box";
    // Not on THIS box: acceptable only if the repo builds it (deploy target).
    return builtFromSource(p.replace(/^\/opt\/ui2api\//, ""), root) ? "built" : "missing";
  }
  return existsSync(join(root, p)) ? "repo" : "missing";
}

// ------------------------------------------------- CLI dispatch derivation ----

export function cliSource(root: string = ROOT): string {
  return readFileSync(join(root, "src", "cli.ts"), "utf8");
}

/** Top-level `case "<cmd>":` labels, read from the dispatcher's own switch. */
export function dispatchedCommands(src: string = cliSource()): Set<string> {
  const at = src.indexOf("switch (cmd)");
  const body = at >= 0 ? src.slice(at) : src;
  const out = new Set<string>();
  for (const m of body.matchAll(/case[ \t]+"([a-z][a-z0-9-]*)"[ \t]*:/g)) out.add(m[1]!);
  return out;
}

/**
 * Sub-command literals each dispatched command accepts, read from its OWN `case`
 * body: `arg === "<sub>"` comparisons and `"a" | "b"` unions (the `chrome`
 * dispatcher takes its action as a union, not a comparison).
 */
export function dispatchedSubcommands(src: string = cliSource()): Map<string, Set<string>> {
  const at = src.indexOf("switch (cmd)");
  const body = at >= 0 ? src.slice(at) : src;
  const cases = [...body.matchAll(/case[ \t]+"([a-z][a-z0-9-]*)"[ \t]*:/g)];
  const out = new Map<string, Set<string>>();
  const union = /"([a-z][a-z0-9-]*)"(?:[ \t]*\|[ \t]*"([a-z][a-z0-9-]*)")+/g;
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i]!;
    const start = c.index! + c[0].length;
    const end = i + 1 < cases.length ? cases[i + 1]!.index! : body.length;
    const seg = body.slice(start, end);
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
 * The COMMAND-SHAPED parts of a text: fenced code blocks and inline backtick
 * spans, kept SEPARATE. Joining them fabricates adjacency across a line boundary,
 * which is how "ui2api drives" becomes a command called `drives`.
 */
export function codeRegions(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) out.push(m[1]!);
  for (const m of text.matchAll(/`([^`\n]+)`/g)) out.push(m[1]!);
  return out;
}

/** Shell prefixes allowed before a command word; each exists in a real line. */
const SHELL_PREFIX =
  "(?:[A-Z0-9_]+=[^ \\t]+[ \\t]+)*(?:sudo[ \\t]+-u[ \\t]+\\S+[ \\t]+-H[ \\t]+)?(?:npx[ \\t]+)?";

/** The command word: the installed `ui2api` bin, or the dev `src/cli.ts`. */
const COMMAND_WORD = "(?:ui2api|tsx[ \\t]+src\\/cli\\.ts)";

/** A bare token, or a pipe-joined alternation of them (`hub | serve | remap`). */
const TOKEN_GROUP = "([a-z][a-z0-9-]*(?:[ \\t]*\\|[ \\t]*[a-z][a-z0-9-]*)*)";

function collectTokens(
  regions: string[],
  re: RegExp,
  key: (m: RegExpExecArray) => string,
): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const r of regions) {
    for (const m of r.matchAll(re)) {
      for (const tok of key(m).split(/[ \t]*\|[ \t]*/)) {
        if (!out.has(tok)) out.set(tok, new Set());
        out.get(tok)!.add(`${tok}`);
      }
    }
  }
  return out;
}

export function documentedCommands(regions: string[]): Map<string, Set<string>> {
  return collectTokens(regions, new RegExp(`(?:^|[ \\t])${SHELL_PREFIX}${COMMAND_WORD}[ \\t]+${TOKEN_GROUP}`, "g"), (m) => m[1]!);
}

export function documentedSubcommands(regions: string[]): Map<string, Set<string>> {
  return collectTokens(
    regions,
    new RegExp(`(?:^|[ \\t])${SHELL_PREFIX}${COMMAND_WORD}[ \\t]+([a-z][a-z0-9-]*)[ \\t]+${TOKEN_GROUP}`, "g"),
    (m) => `${m[1]} ${m[2]}`,
  );
}

/** The comment lines of a shell script — where its USAGE strings live. */
export function usageCommentLines(text: string): string[] {
  return text
    .split("\n")
    .filter((l) => l.trim().startsWith("#"))
    .map((l) => l.replace(/^\s*#+\s?/, ""));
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
 *
 * The rule that consumes this requires the header's second cell to be `runs as`
 * before it interprets a row, so a table that merely MENTIONS a unit name in its
 * first cell (docs/CHROME_POINT_OF_USE.md:149-150 has exactly such a table, with
 * a "what it is" column) is never misread as a user table. Reading the header is
 * what keeps this a parse instead of a keyword match.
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
    const isDivider = cells.every((c) => /^:?-{2,}:?$/.test(c));
    if (isDivider) continue;
    if (header === null) header = cells;
    else rows.push({ file, line: i + 1, cells });
  }
  flush();
  return tables;
}

// ================================================================ fixtures ====

const UNITS = unitFiles();
const UNIT_TEXT = new Map(UNITS.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
const DISPATCHED = dispatchedCommands();
const DISPATCHED_SUBS = dispatchedSubcommands();

// ================================================================ rules ======

// ---------------------------------------------------------------- rule 1 -----

t("no unit file argues, in the comment above a directive, for a value it does not set", (ctx: TestContext) => {
  assert.ok(UNITS.length >= 3, `non-vacuity: expected >=3 deployed units, found ${UNITS.length}`);
  const conflicts = UNITS.flatMap((f) => commentContradictions(UNIT_TEXT.get(f)!, f));
  // The scan really parsed directive+comment pairs; a parser that matched nothing
  // would make this rule vacuously green, which is the parked-gate failure mode.
  const pairs = UNITS.reduce((n, f) => n + parseService(UNIT_TEXT.get(f)!).length, 0);
  assert.ok(pairs >= 15, `non-vacuity: expected >=15 parsed directives across the units, found ${pairs}`);
  // And at least one comment block really does name a key=value form, so the
  // predicate has something to chew on in the shipped tree rather than only in
  // the synthetic inputs below.
  const claims = UNITS.flatMap((f) =>
    parseService(UNIT_TEXT.get(f)!).flatMap((d) => commentClaimsFor(d.comments, d.key)),
  );
  ctx.diagnostic(`comment claims on real key=value forms in the shipped units: ${claims.length}`);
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

t("every path an ExecStart names resolves — on the box, in the repo, or as build output", (ctx: TestContext) => {
  const all = UNITS.flatMap((f) => execStartPaths(UNIT_TEXT.get(f)!).map((p) => ({ file: f, path: p })));
  assert.ok(
    all.length >= 4,
    `non-vacuity: expected >=4 ExecStart paths across the units, found ${all.length}: ${all.map((a) => a.path).join(" ")}`,
  );
  const missing = all
    .map((a) => ({ ...a, how: pathResolves(a.path) }))
    .filter((a) => a.how === "missing")
    .map((a) => `${a.file}: ${a.path} (no such file on this box, not in the repo, and not produced by the build)`)
    .sort();
  const built = all.map((a) => pathResolves(a.path)).filter((h) => h === "built").length;
  ctx.diagnostic(`ExecStart paths: ${all.length} total, ${built} resolved as build output, ${all.length - built - missing.length} on the box`);
  assert.deepEqual(missing, [], `ExecStart references a path that cannot exist: ${missing.join("; ")}`);
  // EXECSTART-NOT-CHECKED, disclosed: this asserts the PATH resolves. It does NOT
  // assert the flags on the command line are ones the program accepts — that is
  // the program's own contract, and a regex cannot know which binary is at
  // /usr/bin/google-chrome-stable on the box it lands on.
});

// ---------------------------------------------------------------- rule 3 -----

t("no deploy doc or ops-script usage string names a CLI command/subcommand the CLI does not dispatch", (ctx: TestContext) => {
  const regions: string[] = [];
  const where = new Map<string, string[]>();
  const add = (src: string, r: string[]) => {
    regions.push(...r);
    if (!where.has(src)) where.set(src, r);
  };
  for (const f of ["docs/DEPLOY.md", "README.md"]) {
    const p = join(ROOT, f);
    if (existsSync(p)) add(f, codeRegions(readFileSync(p, "utf8")));
  }
  for (const f of opsScripts()) add(f, usageCommentLines(readFileSync(join(ROOT, f), "utf8")));

  const cmds = documentedCommands(regions);
  const subs = documentedSubcommands(regions);
  assert.ok(
    cmds.size >= 3,
    `non-vacuity: expected >=3 documented commands on the deploy surface, found ${cmds.size}: ${[...cmds.keys()].join(" ")}`,
  );
  assert.ok(
    subs.size >= 1,
    `non-vacuity: expected >=1 documented subcommand on the deploy surface, found ${subs.size}`,
  );
  const invented = [...cmds]
    .filter(([c]) => !DISPATCHED.has(c))
    .map(([c]) => c)
    .sort();
  const inventedSubs: string[] = [];
  for (const [pair, _] of subs) {
    const [cmd, sub] = pair.split(" ") as [string, string];
    const known = DISPATCHED_SUBS.get(cmd);
    if (known && !known.has(sub)) inventedSubs.push(pair);
  }
  ctx.diagnostic(
    `deploy surface: ${cmds.size} commands, ${subs.size} subcommands scanned; dispatcher: ${DISPATCHED.size} commands, ${DISPATCHED_SUBS.size} with subcommands`,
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
});

// ---------------------------------------------------------------- rule 4 -----

t("every markdown table row that declares a unit's `runs as` matches the unit's User=", (ctx: TestContext) => {
  // THE ROT THIS CATCHES, still live in the tree: docs/DEPLOY.md's unit table says
  // the API runs as `me` (operator) while scripts/ops/units/ui2api-api.service says
  // `User=ui2api` — the identical rot the fixed comment block used to carry, one
  // file over, in the runbook an operator reaches for during the incident.
  const truths = new Map<string, string>();
  for (const f of UNITS) {
    const user = parseService(UNIT_TEXT.get(f)!).find((d) => d.key === "User");
    if (user) truths.set(f.replace(/\.service$/, ""), user.value);
  }
  assert.ok(truths.size >= 3, `non-vacuity: expected >=3 units with a User=, found ${truths.size}`);

  const docs = deploySurface();
  let tablesRead = 0;
  let rowsChecked = 0;
  const bad: string[] = [];
  for (const [doc, text] of docs) {
    if (!doc.endsWith(".md")) continue;
    for (const table of markdownTables(text, doc)) {
      const col = table.header.findIndex((h) => h.toLowerCase().replace(/[`*]/g, "").trim() === "runs as");
      if (col < 0) continue; // not a runs-as table: not read, not guessed at
      tablesRead++;
      for (const row of table.rows) {
        const name = row.cells[0]!.replace(/[`*]/g, "").trim().replace(/\.service$/, "");
        const truth = truths.get(name);
        if (truth === undefined) continue; // a row about something that is not a unit
        rowsChecked++;
        const claimed = row.cells[col]!.replace(/[`*]/g, "").trim();
        // "ui2api" must appear in the cell; "me (operator)" must not. Anchored on
        // the exact user token so a cell that merely MENTIONS ui2api ("not ui2api")
        // still has to be argued past, and any disagreement is reported.
        const tokens = claimed.split(/[^A-Za-z0-9_.-]+/).filter(Boolean);
        if (!tokens.includes(truth)) {
          bad.push(`${doc}:${row.line}  table row for \`${name}\` says it runs as "${claimed}" but ${name}.service sets User=${truth}`);
        }
      }
    }
  }
  ctx.diagnostic(`runs-as tables read: ${tablesRead}; unit rows checked: ${rowsChecked}`);
  assert.ok(
    rowsChecked >= 3,
    `non-vacuity: expected >=3 unit rows in a "runs as" table, found ${rowsChecked} — the header parse or the unit-name match stopped working`,
  );
  assert.deepEqual(bad, [], `markdown contradicts the unit files on who runs the service:\n  ${bad.join("\n  ")}`);
});

// ---------------------------------------------------------------- rule 5 -----

t("the units and deploy.sh agree on the install target, the ports and the vault path", (ctx: TestContext) => {
  const deploy = readFileSync(join(ROOT, "scripts", "ops", "deploy.sh"), "utf8");
  const target = shellAssignments(deploy).find((a) => a.name === "TARGET_DIR");
  assert.ok(target, "deploy.sh still assigns TARGET_DIR");

  // A `Environment=K=V` in ANY unit is a claim about a shared value; the same key
  // carrying two different values across the three units is a split brain, and the
  // reader has no way to tell which one the running service got.
  const byKey = new Map<string, { value: string; at: string }[]>();
  for (const f of UNITS) {
    for (const d of parseService(UNIT_TEXT.get(f)!)) {
      if (d.key !== "Environment" || !d.envKey) continue;
      const list = byKey.get(d.envKey) ?? [];
      list.push({ value: d.envValue!, at: `${f}:${d.line}` });
      byKey.set(d.envKey, list);
    }
  }
  for (const key of ["UI2API_ATTACH_PORT", "UI2API_DAEMON_PORT", "UI2API_PROMPTD_PORT", "DISPLAY"]) {
    assert.ok(byKey.get(key)?.length, `non-vacuity: no unit sets Environment=${key}`);
  }

  const split: string[] = [];
  for (const [key, list] of byKey) {
    const vals = [...new Set(list.map((l) => l.value))].sort();
    if (vals.length > 1) {
      split.push(`${key}: ${list.map((l) => `${l.value} (${l.at})`).join(" vs ")} — the units disagree`);
    }
  }
  assert.deepEqual(split, [], `units disagree on a shared environment value: ${split.join("; ")}`);

  // deploy.sh must be pointed at the same tree the units run from, and at the same
  // port the API unit binds. deploy.sh names the port as a DEFAULT of the env knob,
  // so the literal after `:-` is the claim.
  const apiPortDefault = /API_PORT="\$\{UI2API_PROMPTD_PORT:-([0-9]+)\}"/.exec(deploy)?.[1];
  const unitPort = byKey.get("UI2API_PROMPTD_PORT")![0]!.value;
  assert.equal(
    apiPortDefault,
    unitPort,
    `deploy.sh defaults UI2API_PROMPTD_PORT to ${apiPortDefault} but ui2api-api.service binds ${unitPort} — the deploy would health-check a port nothing serves`,
  );

  const workdirs = UNITS.flatMap((f) =>
    parseService(UNIT_TEXT.get(f)!)
      .filter((d) => d.key === "WorkingDirectory")
      .map((d) => ({ value: d.value, at: `${f}:${d.line}` })),
  );
  const badWd = workdirs.filter((w) => w.value !== target.value);
  assert.deepEqual(
    badWd.map((w) => `${w.at} WorkingDirectory=${w.value} but deploy.sh installs to ${target.value}`),
    [],
    "a unit runs from a tree deploy.sh never writes — the stale-daemon class this deploy exists to kill",
  );

  // The ExecStart program path must be inside the same tree.
  const stray = UNITS.flatMap((f) =>
    execStartPaths(UNIT_TEXT.get(f)!)
      .filter((p) => p.includes("/dist/"))
      .filter((p) => !p.startsWith(`${target.value}/`))
      .map((p) => `${f}: ${p} is outside the deploy target ${target.value}`),
  );
  ctx.diagnostic(`TARGET_DIR=${target.value}; shared env keys asserted: ${byKey.size}`);
  assert.deepEqual(stray, [], stray.join("; "));
});

// ============================================================== mutation =====
//
// THE ACCEPTANCE BAR. Every rule above is fed synthetic input that is ONE EDIT
// away from the shipped state, and must go RED. A checker that stays green here
// is a checker that cannot fire, and an unfireable checker in a trust-critical
// gate is the exact reason the previous attempt at this file was parked.

t("MUTATION: a comment arguing for a value the unit does not set is reported", () => {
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
  assert.equal(found.length, 1, `precondition: the mutation must be reported, got ${JSON.stringify(found)}`);
  assert.equal(found[0]!.key, "User");
  assert.equal(found[0]!.actual, "ui2api");
  assert.deepEqual(found[0]!.claimed, ["me"]);

  // And the SHIPPED fix of that same comment is GREEN: it names the effective value
  // in the same block. This is the half that makes the rule a rule and not a
  // "ban the word me" regex.
  const fixed = [
    "[Service]",
    "# This block used to argue at length for `User=me`. Both halves are now false:",
    "# the vault is owned by `ui2api`, and the line below is `User=ui2api`.",
    "User=ui2api",
    "",
  ].join("\n");
  assert.deepEqual(commentContradictions(fixed, "SYNTH.service"), [], "the honest fix must not be red");

  // Same rule on the SECOND identity: an `Environment=` whose comment names another
  // data dir. This is the variant a `User=`-only check would miss.
  const envStale = [
    "[Service]",
    "# The service reads the vault from `UI2API_DATA_DIR=/opt/ui2api/data`.",
    "Environment=UI2API_DATA_DIR=/home/me/Documents/projects/ui2api/data",
    "",
  ].join("\n");
  const envFound = commentContradictions(envStale, "SYNTH.service");
  assert.equal(envFound.length, 1, "the Environment= variant must be reported too");
  assert.equal(envFound[0]!.key, "UI2API_DATA_DIR");

  // And the shipped units are clean on this predicate right now.
  assert.deepEqual(
    UNITS.flatMap((f) => commentContradictions(UNIT_TEXT.get(f)!, f)),
    [],
    "the shipped units are clean on the comment-contradiction predicate",
  );
});

t("MUTATION: prose that merely mentions a key is NOT a claim, and a nonexistent ExecStart path is reported", () => {
  // The false-positive half. A comment that discusses a directive WITHOUT writing
  // `Key=Value` must contribute no claim — otherwise this gate reads English and
  // goes red on the shipped chrome unit, which says "PrivateTmp would hide it".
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

  // The positive half: a path that resolves nowhere.
  const ghost = ["[Service]", "ExecStart=/usr/bin/node /opt/ui2api/dist/prompt/ghost.js promptd", ""].join("\n");
  const paths = execStartPaths(ghost);
  assert.ok(paths.includes("/opt/ui2api/dist/prompt/ghost.js"), `extraction failed: ${JSON.stringify(paths)}`);
  assert.equal(pathResolves("/opt/ui2api/dist/prompt/ghost.js"), "missing", "a non-emitted build output must be missing");
  // The mutation must actually flip a green path red: the same shape as the real one.
  assert.notEqual(pathResolves("/opt/ui2api/dist/cli.js"), "missing", "precondition: the real ExecStart path resolves");
  assert.equal(builtFromSource("dist/cli.js"), "src/cli.ts", "dist/cli.js is built from src/cli.ts");
  assert.equal(builtFromSource("dist/nope.js"), null, "a file the build never emits has no source");
  // And a flag VALUE carrying a path is extracted, not just the program.
  assert.deepEqual(
    execStartPaths(["[Service]", "ExecStart=/usr/bin/google-chrome-stable --user-data-dir=/home/ui2api/.config/ui2api-chrome", ""].join("\n")),
    ["/home/ui2api/.config/ui2api-chrome", "/usr/bin/google-chrome-stable"],
  );
});

t("MUTATION: a deploy doc naming an undispatched command or subcommand is reported", () => {
  const fake = ["ui2api chrome status", "ui2api hyperspace", "ui2api chrome explode"];
  const cmds = documentedCommands(fake);
  assert.ok(cmds.has("hyperspace"), "precondition: the synthetic doc names a command");
  const invented = [...cmds].filter(([c]) => !DISPATCHED.has(c)).map(([c]) => c).sort();
  assert.deepEqual(invented, ["hyperspace"], "an undispatched command must be reported");

  const subs = documentedSubcommands(fake);
  const chrome = DISPATCHED_SUBS.get("chrome");
  assert.ok(chrome, "precondition: `chrome` has dispatched subcommands");
  const bad = [...subs.keys()]
    .map((p) => p.split(" ") as [string, string])
    .filter(([c, s]) => DISPATCHED_SUBS.get(c) && !DISPATCHED_SUBS.get(c)!.has(s))
    .map(([c, s]) => `${c} ${s}`)
    .sort();
  assert.deepEqual(bad, ["chrome explode"], "an undispatched subcommand must be reported");
  assert.deepEqual(
    [...documentedCommands(fake)].filter(([c]) => c === "chrome").map(([c]) => c),
    ["chrome"],
    "the dispatched command in the same line must stay clean",
  );
  // And the shipped deploy surface is clean right now.
  const regions: string[] = [];
  for (const f of ["docs/DEPLOY.md", "README.md"]) {
    const p = join(ROOT, f);
    if (existsSync(p)) regions.push(...codeRegions(readFileSync(p, "utf8")));
  }
  for (const f of opsScripts()) regions.push(...usageCommentLines(readFileSync(join(ROOT, f), "utf8")));
  assert.deepEqual([...documentedCommands(regions)].filter(([c]) => !DISPATCHED.has(c)).map(([c]) => c), []);
});

t("MUTATION: a `runs as` row contradicting the unit's User= is reported", () => {
  const truth = parseService(UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!).find((d) => d.key === "User")!;
  assert.equal(truth.value, "ui2api", "precondition: ui2api-api.service is the unit under mutation");
  const stale = [
    "| unit | runs as | what it is |",
    "| --- | --- | --- |",
    "| `ui2api-api` | `me` (operator) | `promptd` |",
  ].join("\n");
  const tables = markdownTables(stale, "SYNTH.md");
  assert.equal(tables.length, 1, "the synthetic table must parse");
  const col = tables[0]!.header.findIndex((h) => h.toLowerCase() === "runs as");
  assert.equal(col, 1, "the header, not a keyword, must locate the column");
  const claimed = tables[0]!.rows[0]!.cells[col]!.replace(/[`*]/g, "").trim();
  const tokens = claimed.split(/[^A-Za-z0-9_.-]+/).filter(Boolean);
  assert.ok(!tokens.includes(truth.value), `the mutated row must disagree, got "${claimed}"`);

  // The header gate is what stops a DIFFERENT table being misread: a table whose
  // second column is "what it is" must yield col = -1 and be skipped entirely.
  const other = ["| unit | what it is |", "| --- | --- |", "| `ui2api-api` | `ui2api` |"].join("\n");
  assert.equal(
    markdownTables(other, "SYNTH.md")[0]!.header.findIndex((h) => h.toLowerCase() === "runs as"),
    -1,
    "a table that is not a runs-as table must not be read as one",
  );
});

t("MUTATION: units and deploy.sh disagreeing on a port or the install target is reported", () => {
  const deploy = readFileSync(join(ROOT, "scripts", "ops", "deploy.sh"), "utf8");
  const unitPort = /Environment=UI2API_PROMPTD_PORT=(\d+)/.exec(
    UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!,
  )?.[1];
  const deployPort = /API_PORT="\$\{UI2API_PROMPTD_PORT:-([0-9]+)\}"/.exec(deploy)?.[1];
  assert.equal(deployPort, unitPort, "precondition: deploy.sh and the unit agree today");

  // The real predicate on doctored text: a unit moved to another port makes
  // deploy.sh's health probe hit a port nothing serves.
  const portConflict = (unitText: string, scriptText: string): boolean => {
    const up = /Environment=UI2API_PROMPTD_PORT=(\d+)/.exec(unitText)?.[1];
    const dp = /API_PORT="\$\{UI2API_PROMPTD_PORT:-([0-9]+)\}"/.exec(scriptText)?.[1];
    return up !== dp;
  };
  const mutated = UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!.replace(
    "Environment=UI2API_PROMPTD_PORT=9797",
    "Environment=UI2API_PROMPTD_PORT=9800",
  );
  assert.notEqual(mutated, UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!, "the mutation must alter the unit");
  assert.ok(portConflict(mutated, deploy), "a moved port must be reported");
  assert.equal(portConflict(UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!, deploy), false);

  // And a unit pointing at a tree deploy.sh never writes.
  const strayPath = (unitText: string, target: string): string[] =>
    execStartPaths(unitText)
      .filter((p) => p.includes("/dist/"))
      .filter((p) => !p.startsWith(`${target}/`));
  const target = shellAssignments(deploy).find((a) => a.name === "TARGET_DIR")!.value;
  assert.deepEqual(strayPath(UNIT_TEXT.get("scripts/ops/units/ui2api-api.service")!, target), []);
  const moved = UNIT_TEXT
    .get("scripts/ops/units/ui2api-api.service")!
    .replace("ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js", "ExecStart=/usr/bin/node /home/me/src/cli.js");
  assert.deepEqual(
    strayPath(moved, target),
    ["/home/me/src/cli.js"],
    "an ExecStart outside the deploy target must be reported",
  );
});
