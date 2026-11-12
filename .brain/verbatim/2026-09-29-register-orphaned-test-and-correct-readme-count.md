You are an L2 agent. Do EXACTLY the narrow task below. Do not re-plan, do not widen scope, do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L2. You do this one thing, then report. You do NOT decide engineering direction and you do NOT touch files outside the ones named.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test` (CI owns it).
- Do NOT run `git commit`, `git push`, `git add`, or any broad `git checkout`. Other agents have in-flight work in this tree.
- Another agent is concurrently editing `src/prompt/http.ts`. Do not touch it.

=== THE TASK: register one orphaned test file and correct one stale documented number ===

TWO SEPARATE SMALL FIXES, both forced by a machine gate. `test/doc-numbers-truth.test.ts` derives two sets — the `*.test.ts` files named in `package.json`'s `scripts["test:unit"]` and the `*.test.ts` files actually on disk in `test/` — and asserts they are EQUAL IN BOTH DIRECTIONS, plus that the README's claimed hermetic-unit-test-file count equals the script's real count. It is currently RED.

FIX 1 — REGISTER THE ORPHAN.
`test/pool-watchdog-fairness.test.ts` (14 hermetic tests) exists on disk and is named by NO script. That makes the gate's `unrun` check fail. Add it to the `test:unit` file list in `package.json`, following the EXACT existing style and ordering convention of that list. Minimal edit only — do not reformat, do not reorder existing entries.

FIX 2 — CORRECT THE README COUNT.
`README.md` claims a hermetic unit-test file count that is now stale (it said 146; the script genuinely lists more after this fix). DERIVE the true number from the script list — count it, do not guess and do not take the number from this brief — and update README.md to the measured value. Change ONLY that number; do not touch any other prose in README.md.

THEN VERIFY:
1. `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts` → must be exit 0. Report the exact command and the pass/fail counts.
2. `timeout -k 5 200 npx tsx --test test/pool-watchdog-fairness.test.ts` → report pass/fail counts (it must pass as registered).
3. `timeout -k 5 180 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck` → report both.
4. Re-run the gate at step 1 a second time AFTER everything, to confirm it is stably green and not passing by accident.

IF THE GATE IS STILL RED after both fixes, do NOT edit `test/doc-numbers-truth.test.ts` to make it pass — that gate is correct and a red gate is information. Instead read the failure carefully and report exactly what it wants and why.

BOUNDS:
- ONLY modify `package.json` and `README.md`.
- Read anything; write only those two.
- Do NOT edit any `test/**` or `src/**` file, `AGENTS.md`, or anything under `scripts/` or `capabilities/`.

REPORT (terse, this shape):
- The exact package.json edit (before/after of the test:unit list)
- The README number: old value, DERIVED new value, and how you derived it
- doc-numbers-truth: command + counts (and the second confirming run)
- pool-watchdog-fairness: command + counts
- tsc --noEmit AND npm run typecheck results
- ANYTHING the gate still wants that you did not do, reported not forced
- HONESTY NOTE: anything unverified
Do not claim anything you did not run.
