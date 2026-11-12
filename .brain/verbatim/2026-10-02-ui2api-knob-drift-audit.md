READ-ONLY audit of /home/me/Documents/projects/ui2api. You own ONE narrow slice: the UI2API_* environment knobs — which are READ in code, which are DOCUMENTED in the AGENTS.md knob table, and where the two drift.

HARD RULES: READ-ONLY. No edits, no writes, no formatting, no commits, no new files. In particular do NOT update AGENTS.md even when you find drift — report it instead. Do NOT read anything under .brain/**. Do NOT run tests or builds. Do NOT touch or even read src/prompt/consumer-surface.ts, src/runtime/error-redaction.ts, src/runtime/verification-class.ts, src/runtime/capability-probe.ts (other agents own those files). EVERY shell command must be wrapped as `timeout -k 5 <secs> <cmd>` with a realistic <secs>; exit 124 is a NAMED FAILURE you report, never a silent retry loop.

ESTABLISHED FACT (do not re-derive): AGENTS.md carries an environment-knob table titled as "the full UI2API_* surface", reported as 62 rows and 62/62 file-correct, pinned by test/ci-contract-knob-cites.test.ts.

YOUR TASKS:
1. Extract the COMPLETE VERBATIM list of UI2API_* knob names actually READ anywhere in src/ and scripts/. Run:
   timeout -k 5 60 rg -n --no-heading -o -e 'UI2API_[A-Z0-9_]+' src scripts
   Deduplicate by name and give the reading file:line for EACH name. Note carefully: some knobs are read INDIRECTLY through an exported name constant — the pattern is `export const X_ENV = "UI2API_Y"` followed later by `process.env[X_ENV]`. For those the literal string appears ONLY on the name-constant line; the real read is at a different line. Identify these and report BOTH the name-constant line (where the literal lives) and the actual process.env read line.
2. Extract the COMPLETE VERBATIM list of knob names in the AGENTS.md environment-knob table. Read the table directly out of AGENTS.md (it is a markdown table with a `knob` column, a `purpose` column, a `default` column and a `read at` column). Give each knob plus its `read at` cell.
3. DIFF the two lists. Report exactly three groups:
   (a) knobs READ in code but UNDOCUMENTED in the AGENTS.md table
   (b) knobs DOCUMENTED in the table but READ NOWHERE in src/ or scripts/
   (c) duplicate names within either list (a name appearing twice in one list)
4. Open test/ci-contract-knob-cites.test.ts, find the EXACT assertion(s) that enforce the "a knob added to the code without a doc row fails the suite" convention, and QUOTE them verbatim with line numbers. Also state whether the test counts rows (e.g. asserts "62 rows") and whether that count is computed from the code or hard-typed — quote the line that proves which.
5. Classify EACH knob's occurrences as CANONICAL DEFINITION (the exported name constant / the single literal that defines it) versus an INDEPENDENT STRING RE-TYPED AT A SECOND SITE. Only the latter is a candidate. Report each candidate with file:line for both sites and the concrete drift scenario: one site is renamed and the other keeps the old name, so `process.env[...]` silently reads `undefined` — name which env var would go undefined.

CONSTRAINTS: Report ONLY what you actually read. If you did not verify something, say "unverified" explicitly. Never present inference as observation.

OUTPUT: a compact plain-text report with these headings, no preamble:
## knobs read in code (name + file:line, canonical vs re-typed)
## knobs documented in AGENTS.md (name + read-at cell)
## diff (a undocumented / b documented-not-read / c duplicates)
## enforcing assertion in test/ci-contract-knob-cites.test.ts (quoted verbatim + line numbers, and whether the row count is computed or hard-typed)
## independent drift candidates (both sites file:line + concrete undefined-var scenario)
## verdict (one line: CANDIDATES: <n> + strongest candidate in a few words)
