You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (node:test, tsx runner, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. You own EXACTLY ONE goal end to end: plan it, edit the files, run the bounded checks, commit, and report. You must NOT fix anything outside your file region, must NOT spawn further agents.

=== YOUR GOAL (GOAL 232) ===
AGENTS.md promises (around lines 418-419): "Line-exactness is re-measured as a disclosed count that must not regress." But test/ci-contract-knob-cites.test.ts computes that drift count and NEVER asserts a budget on it. Mutation-proven: changing one exactly-correct cite from src/runtime/file-attach.ts:54 to :1 moved drift 30 -> 31 and the gate still exited 0 (pass 11 / fail 0). So 30 of 70 rows (43%) are ALREADY stale-line, and the count can climb to 70/70 silently. That is the knob table's only reader-facing value rotting unchecked.

=== VERIFY FIRST (it takes 2 minutes and the number is load-bearing) ===
Reproduce the measurement:
  cd /home/me/Documents/projects/ui2api && timeout -k 5 120 npx tsx --test test/ci-contract-knob-cites.test.ts
and read the drift diagnostic it prints. Record the CURRENT real drift number. Do not trust my brief over your own measurement — if it differs, say so and use yours.

=== WHAT TO DO ===
1. Add a DRIFT_BUDGET constant next to the file's existing UNDOC_BUDGET = 0 and CITE_BUDGET = 0, and assert drift.length <= DRIFT_BUDGET in a real top-level test(...) (this repo's rule: NEVER assert inside a bare describe body — a pin nobody counts is a pin nobody reads, and that mistake already cost this project 8 phantom tests once).
2. Set DRIFT_BUDGET to the CURRENT measured drift, so the gate goes green without pretending the existing 30 are fine. Then REPAIR those rows so the drift actually reaches 0, and set DRIFT_BUDGET = 0. Prefer 0: this project already holds two other budgets at 0, and 0 is the honest state once fixed.
   - Repairing means correcting each stale cite to the line where the knob is actually read. Re-derive each one by reading the file — do not guess. Note that several knobs are read through an exported name constant (e.g. `export const X_ENV = "UI2API_Y"` then read as process.env[X_ENV]); AGENTS.md's own convention is that such a row cites the NAME line, not the read line. Follow that convention where it applies.
   - If a row's cite is genuinely undecidable (the file is right but the "line" is meaningless), do NOT paper over it — report it and consider citing the bare path the way AGENTS.md already does for its 5 named bare-path cells.
3. Update the AGENTS.md prose block (around lines 426-427) so the DISCLOSED figures state the drift count alongside "70 rows, 70/70 file-correct, 0 wrong-file, 5 bare-path cells". That block is currently incomplete precisely because the number was never enforced. Keep the three existing figures true — verify them, do not assume.
4. Note: test/doc-numbers-truth.test.ts asserts some hand-typed figures in this file. If your AGENTS.md edit breaks it, fix the prose (or the gate if the gate is now genuinely obsolete) — do not weaken the gate's intent.

=== CONSTRAINTS ===
- Every command MUST be bounded with `timeout -k 5 <secs> ...`. A hang must be a named failure (exit 124).
- Do NOT run the full suite (test:unit) — the orchestrator owns that. Run test/ci-contract-knob-cites.test.ts, test/doc-numbers-truth.test.ts, and any knob gate you affect (bounded).
- Do NOT touch src/ runtime code — this goal is about the gate and the doc it keeps true. If you find a genuine src bug while re-deriving a cite, REPORT it, do not fix it.
- Do not weaken or edit any other existing gate. No new allow-lists.
- Other agents are concurrently editing OTHER files in this same tree. Do not touch, revert, or `git add -A`. Stage EXPLICIT paths only and re-check `git status --short` immediately before committing.

=== WHAT TO REPORT BACK ===
- the measured drift number you started from
- the DRIFT_BUDGET you set and the final measured drift
- how many cites you repaired and any you could NOT resolve (list them with the reason)
- the updated AGENTS.md figures, quoted
- pass/fail counts with REAL exit codes
- the commit sha
Keep it under 350 words.
