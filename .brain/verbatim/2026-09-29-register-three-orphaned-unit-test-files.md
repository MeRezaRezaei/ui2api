You are an L2 agent. Do EXACTLY the narrow task below. Do not re-plan, do not widen scope, do not touch any other concern, do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L2. You do this one thing, then report. You do NOT decide engineering direction, you do NOT touch files outside the ones named, and you do NOT spawn further work.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test` (too slow for a terminal; CI owns it).
- Do NOT run `git commit`, `git push`, `git add`, or any broad `git checkout`. Other agents have in-flight work in this tree.

=== THE TASK: register two new hermetic test files in the test:unit script ===

TWO NEW TEST FILES EXIST IN THE TREE AND ARE CURRENTLY ORPHANED — they are never run by anything:
- `test/answer-read-timeout.test.ts` (7 hermetic tests; pins that a hung `page.evaluate` read ends an ask in bounded time instead of hanging forever)
- `test/model-verification-consistent.test.ts` (11 hermetic tests; pins that every advertised model has a dated, evidenced verification record)
- `test/prod-probe-verdict.test.ts` (15 hermetic tests; pins that the live chat-surface probe FAILS when zero advertised models answer, instead of accepting `pool_queue_timeout` as a pass)

WHY THIS MATTERS AND WHY IT IS NOT OPTIONAL: `test/doc-numbers-truth.test.ts` (around lines 272-283) machine-pins the `test:unit` file list against what is on disk in `test/` — a test file that exists on disk but is absent from `package.json`'s `test:unit` script makes that gate FAIL. So these three files must be added or the suite goes red.

DO EXACTLY THIS:
1. Read `package.json` and find the `test:unit` script. Read `test/doc-numbers-truth.test.ts` (especially the part that derives the file list) so you understand precisely what it measures — read the code, do not guess the rule.
2. Add the three files above to the `test:unit` script's file list, following the EXACT existing ordering/style convention of that list (do not reformat, do not reorder existing entries, do not reformat the JSON beyond the minimal edit).
3. Verify the list is what the gate expects: run `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts` and report the result. If it is still red, read the failure message and fix the ACTUAL cause — but if the cause is a number that legitimately changed (a file count the gate derives from disk), report it precisely rather than editing `test/doc-numbers-truth.test.ts` (not your file). Editing that gate to make a red go away is forbidden.
4. Run each of the three newly-registered test files to confirm they pass as registered: `timeout -k 5 180 npx tsx --test test/answer-read-timeout.test.ts test/model-verification-consistent.test.ts test/prod-probe-verdict.test.ts` and report the exact pass/fail counts.
5. Run `timeout -k 5 180 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck` and report both.

BOUNDS:
- ONLY modify `package.json`.
- Read anything; write only `package.json`.
- Do NOT edit any `test/**` or `src/**` file. If a test fails for a reason that is NOT the registration, report it (file, test name, error) and leave it alone — another owner has it.

REPORT (terse, this shape):
- The exact edit you made to package.json (the before/after of the test:unit script)
- What `test/doc-numbers-truth.test.ts` actually measures, in one sentence, and why the registration was required
- `doc-numbers-truth` result: command + outcome
- The three registered test files: command + pass/fail counts
- tsc --noEmit AND npm run typecheck results
- ANY failure you found that is NOT the registration, reported not fixed
- HONESTY NOTE: anything unverified
Do not claim anything you did not run.
