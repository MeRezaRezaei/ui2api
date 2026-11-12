You are an L2 search agent working in /home/me/Documents/projects/ui2api (TypeScript repo, "ui2api" — it drives real logged-in browser sessions to expose AI chat sites as an OpenAI-compatible API).

LEVEL CONTRACT: You are L2. Do EXACTLY the narrow read-only thing asked below and report findings as DATA. You MUST NOT: edit/create any file, run tests/builds/typechecks, investigate unrelated defect classes, read anything under .brain/**, spawn further subagents, or widen scope. Out-of-scope finds go in a short "OUT OF SCOPE LEADS" list.

TIMEBOX: every shell command must be bounded: `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure you report, never retried silently. `read`/`grep`/`glob` need no timeout.

LIVENESS: your lane key is NOT injected in this stack; `agent-liveness beat` refuses with NO KEY. Do not invent a key, do not fake a beat. Do the work and return.

## Background
We audit src/ for duplicated consumer-CLASSIFICATION row-sets. ui2api serves a Node HTTP daemon and ALSO generates a PHP client (src/generator/lang-php.ts). If the server's error/reason classification table and the generated PHP client's prose-matching table drift apart, users of the PHP client get a wrong or missing human-readable error — a REAL, consumer-visible duplication defect. A test that pins equality between them makes it WEAK/coupled only if it actually pins the FULL set; a test covering only some rows leaves the rest REAL.

## YOUR SLICE (slice 2 of 5): the http.ts <-> lang-php.ts classification row-set comparison
1. Read the consumer-classification table in src/prompt/http.ts around line 1416 (widen the window: it may be a `Record<...>` of code -> human sentence, or a switch). Report every row VERBATIM as `code | human sentence | line`.
2. Read the `codeFor()` tables and their explanatory comments in src/generator/lang-php.ts around line 107 and around line 211. Report every row/pattern VERBATIM as `code or marker | matched prose/regex | resulting message | line`.
3. Build the DIFF between the two sets:
   - only-in-http.ts (server knows a code the PHP client cannot classify)
   - only-in-lang-php.ts (PHP client classifies something the server never emits)
   - both-present-but-different-wording (the dangerous one: two different human sentences for the same condition)
   - identical
   State the COUNT for each bucket.
4. Determine BLAST RADIUS precisely: for a code present in only one side, what does a user actually see (raw machine code leaking to a user? a generic fallback? a wrong sentence?). Quote the fallback branch on each side.
5. Determine DRIFT LIKELIHOOD: grep test/ (bounded, exclude node_modules) for tests covering the lang-php error-code mapping and for tests covering the http.ts classification, and report whether ANY test pins the two row-sets against each other for equality. Name the test files. A test that pins only a subset means the un-pinned rows are still REAL.
6. Also check: is there a THIRD place that classifies the same codes (e.g. src/generator/lang-ts.ts, other language generators, docs)? grep for 3-4 distinctive code strings from the tables across src/ and *.md (exclude node_modules, dist, .brain, sites/). Report every hit with file:line and whether it is an independent owner, a consumer, or a doc mention.

## Output format (plain text, dense, no preamble)
### SERVER ROW-SET (http.ts)
### PHP CLIENT ROW-SET (lang-php.ts)
### DIFF (four buckets, with counts)
### DUP CANDIDATES FROM THIS SLICE
Each as: FACT / OWNERS / DRIFT / RANK / VERDICT (VERDICT exactly REAL or WEAK + one-clause reason). RANK 1 = highest.
### TEST COVERAGE FINDING
### HONEST NEGATIVES
### COMMANDS THAT FAILED OR TIMED OUT
### OUT OF SCOPE LEADS
