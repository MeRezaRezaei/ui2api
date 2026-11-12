You are an L2 agent. Do EXACTLY the narrow task below. Do not re-plan, do not widen scope, do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L2. You do this one thing, then report. You do NOT decide engineering direction and you do NOT touch files outside the ones named.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test` (CI owns it).
- Do NOT run `git commit`, `git push`, `git add`, or any broad `git checkout`. Other agents have in-flight work in this tree.
- Another agent is concurrently editing `test/ui2api-provisioning.test.ts`, `test/chrome-daemon-reuse.test.ts`, `test/prod-supervision-truth.test.ts`. Do not touch those.

=== THE TASK: remove a FALSE COMMENT and a DUPLICATED CONSTANT in src/prompt/http.ts ===

A just-completed change to `src/prompt/pool.ts` (already landed, do not modify it) exported a shared `DEFAULT_REQUEST_TIMEOUT_MS` and added a `busyWatchdogMs` derived from it. Two things in `src/prompt/http.ts` are now wrong as a result, and BOTH are the defect class this repo treats as its worst: prose that asserts something the code does not do, and a value defined twice that can drift.

FIX 1 — THE FALSE COMMENT (this is the important one; a live outage shipped under it).
`src/prompt/http.ts` around lines 1331-1333 carries this claim, verbatim:
> "The browser call cannot be cancelled mid-flight, so it keeps running in the background and **the pool is still released by its own handler** — but the client gets a NAMED 504 now"

That is FALSE, and it was false at the moment it mattered. `UI2API_REQUEST_TIMEOUT_MS` is a `Promise.race` that only SENDS the 504; nothing cancels the driver. When `driver.ask()` hangs, `pool.release()` is never reached, so the pool slot is held until the new busy watchdog reclaims it. Measured consequence of the false claim being believed: a wedged page held its slot for 1569 seconds across two separate outage events, and the pool SHRANK from 4 workers to 2 — the capacity loss was permanent, not transient.

Replace the false sentence with the TRUTH, in the same comment style and density as the surrounding code. It must state: the driver cannot be cancelled, so it keeps running; the 504 tells the client now; the pool slot is held until the `busyWatchdogMs` watchdog reclaims it (which is derived from this same deadline); the pool therefore recovers on its own. Quote the actual measured evidence briefly. Do not overclaim — if you state a number, it is a number from the brief above.

FIX 2 — THE DUPLICATED CONSTANT.
`src/prompt/http.ts:492` declares `const DEFAULT_REQUEST_TIMEOUT_MS = 300_000;` privately. `src/prompt/pool.ts` now EXPORTS a constant of the same name with the same value. Import the pool's and delete the local declaration, so the daemon's deadline and the pool's watchdog derive from ONE definition and cannot drift. Verify the values really are identical before you delete anything (read both), and if they differ, do NOT silently pick one — report the discrepancy and which is correct.

VERIFY:
1. Read `src/prompt/http.ts` around lines 485-500 and 1320-1355 to see the exact current text before editing.
2. `timeout -k 5 200 npx tsc --noEmit` → must be exit 0.
3. `timeout -k 5 240 npm run typecheck` → must be exit 0.
4. Run the http-touching test files, bounded. Find them: `timeout -k 5 20 grep -l "http.ts\|prompt/http" test/*.test.ts` and run the most relevant ones (at minimum anything named like error-contract, v1-surface-agreement, request-log, status-honesty, registry). Run them with `timeout -k 5 240 npx tsx --test <files>` and report exact pass/fail counts.
5. IMPORTANT — establish a baseline before you edit: run the same test files on the CURRENT tree first and record the counts. Then after your edit, run them again. If a failure exists in BOTH runs, it is pre-existing and you must say so plainly rather than claiming or hiding it. If a failure appears ONLY after your edit, you broke something — fix it before reporting.

BOUNDS:
- ONLY modify `src/prompt/http.ts`.
- Read anything; write only that file.
- Do NOT edit `src/prompt/pool.ts` (it is finished and correct), any `test/**` file, `package.json`, `README.md`, `AGENTS.md`, or anything under `scripts/`.
- If you find something in `src/prompt/http.ts` beyond the two items above that is clearly wrong, REPORT it — do not fix it. Stay in your slice.

REPORT (terse, this shape):
- BASELINE test run: command + counts BEFORE the edit
- The exact old comment text and the exact new comment text you wrote
- Whether the two constants were identical, and what you did
- AFTER test run: command + counts AFTER the edit, and an explicit statement of which failures are pre-existing vs introduced
- tsc --noEmit AND npm run typecheck results
- ANYTHING ELSE WRONG in src/prompt/http.ts that you found and did NOT fix (file:line + what it is)
- HONESTY NOTE: anything unverified
Do not claim anything you did not run.
