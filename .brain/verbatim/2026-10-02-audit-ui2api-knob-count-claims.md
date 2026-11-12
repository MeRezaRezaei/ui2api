You are a READ-ONLY audit subagent (child level L2). Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, do exactly this, nothing else):
Measure the TRUTH of the knob-count claims in AGENTS.md and compare against the docs' claims.

TASKS:
1. AGENTS.md contains a table titled "the full `UI2API_*` surface (GOAL 94)" whose header comment claims "62 rows, 62/62 file-correct, 0 wrong-file, 0 bare-path cells, 0 rows for a knob nothing reads, and every knob read in `src/`+`scripts/` has a row." Determine the ACTUAL number of data rows in that table (the header row and the separator row do not count; the family-prefix rows like `UI2API_WIGOLO_` DO count as rows). Report: actual row count, and the verbatim quoted claim lines with their line numbers.
2. Enumerate every DISTINCT `UI2API_[A-Z0-9_]*` knob name that is actually READ anywhere under `src/` or `scripts/` (grep for the literal string inside quotes or as process.env lookups, excluding occurrences that are only in comments if that is cheap to tell apart — if unsure, report the raw count and the with/without-comment breakdown). Report the total distinct count and the full sorted list of names.
3. Report every knob name that appears as a table row's first cell in the AGENTS.md table, and diff that set against the set from step 2. Report: names in table but never read, names read but missing from table.
4. Do the same diff for the four pinning test files: /home/me/Documents/projects/ui2api/test/ci-contract-knob-cites.test.ts and /home/me/Documents/projects/ui2api/test/env-knob-truth.test.ts — just report what each one pins and at which line, and whether their expectations currently agree with your measured numbers (do NOT run the tests, just read them).

HARD CONSTRAINTS:
- READ-ONLY. Do not create, edit, or delete any file. Do not run the test suite. Do not run `npm`, `npm test`, `npx tsc`, or any build.
- NEVER read or grep anything under `.brain/`. It is the operator's private IP and must not be touched.
- README.md may be READ (you may grep it) but never propose editing it.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>` with a real, sized bound (e.g. `timeout -k 5 30 grep -rn ...`). Exit 124 is a named failure — report it, never retry in a loop.

DELIVERABLE (return this as your final message, terse, data-first):
A. Chat: the quoted claim lines (file:line) and the MEASURED row count. Verdict REAL or WEAK with a one-line reason (a claim is REAL only if measured == claimed).
B. A count comparison table: table rows / read knobs / (table ∩ read) / table-only / read-only, with the two named lists.
C. What each pinning test pins, with file:line, and whether it would currently pass given your measured numbers (reason it out from reading the assertions, do not execute).
D. Any discrepancy you noticed but did not chase.
Do not editorialize. Numbers and file:line cites only.
