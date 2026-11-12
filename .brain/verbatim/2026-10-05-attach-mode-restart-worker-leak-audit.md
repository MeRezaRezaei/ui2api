You are lane `hunt-restart-attach-leak`, LEVEL L2 (READ-ONLY), in the repo /home/me/Documents/projects/ui2api.

## Child level contract (LAW 7 — you are L2, do not drift)
You do EXACTLY the investigation below and report. You must NOT edit any file, must NOT fix anything, must NOT widen into a neighbouring area, and must NOT spawn further subagents. Your output is a REPORT, not a change.

## THE QUESTION TO ANSWER
`src/prompt/pool.ts:945` — `restartBrowser()` does `this.workers = []` with no per-worker teardown. Read `restartBrowser()` (`:927-960`) and answer, from the CODE, whether worker pages/Playwright **contexts** leak in ATTACH mode, and how exactly.

Context you must respect:
- In attach mode the browser is the OPERATOR'S OWN Chrome over CDP and is deliberately NOT closed (`:936-937`, GOAL 119). That rule is load-bearing — closing it kills a human's real signed-in browser.
- Every other eviction path in this file DOES close the driver: the spawn-failure path at `:911` (`await driver.close().catch(...)`), the measured-dead path at `:1049`/`:1056`, the reaper at `:1201`, the eviction sweep at `:1289`, and `close()` at `:1446`. **`restartBrowser()` is the one path that drops the array without any of them** — that asymmetry is the finding to confirm or refute.
- `ChatDriver.close()` is at `src/prompt/driver.ts:960-978`: it closes the page, then the page's **context**, then the browser only if it owns it. So closing a driver's context in attach mode is possible and does not touch the operator's browser.

Specifically answer:
1. Does `restartBrowser()`'s `this.workers = []` leave each dropped worker's page AND its Playwright context open? Name the exact line and the driver method that would have to be called.
2. Does anything LATER reach those leaked contexts? Concretely: can `drainWorker()` hand a **dropped** worker to a queued waiter, and can `close()` (`:1427-1453`) ever reap them? Read `drainWorker` and `release` carefully.
3. Is `/status` (`:1387`, the `workers` map) blind to them, i.e. would live pages exceed `this.max` with no signal?
4. **Is `restartBrowser()` reachable in attach mode at all?** Trace its callers (`:915` inside the spawn-failure path, and any others). If the attach-mode path can never reach it, say so plainly — that changes the severity and I need the truth, not the scarier version.
5. What is the SMALLEST correct fix, in the shape this file already uses (the `:911` / `:1049` / `:1446` teardown shape), and what is the one property a regression test must pin so it cannot regress silently?

## HARD CONSTRAINTS
- READ ONLY. Do not edit, do not `git add`, do not commit, do not run the full suite.
- DO NOT touch `src/prompt/pool.ts` on disk — a concurrent workstream has uncommitted residue in it (39 added lines, uncommitted, not yours). Read it as-is.
- Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` if you run any node/tsx command.
- Every command you run carries a real timeout: `timeout -k 5 <secs> <cmd>`, sized to its real duration. Exit 124 is a NAMED FAILURE you report, never a silent retry.
- You may run at most these two test files if you want runtime evidence (bounded): `test/pool-release-busy-window.test.ts`, `test/pool-atomic-max.test.ts`.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `hunt-restart-attach-leak`, level L2, rung VERIFY (read-only audit), parent `L0-brain-restart`, artifact `none (read-only report)`, start time (ISO), status `running`. That file is CONTENDED — append only, never rewrite or sed it.

## REPORT BACK (≤350 words, dense, no preamble)
Answer 1-5 with `file:line` citations for each. If a claim is an inference rather than something the code states, say which. End with a one-line VERDICT: `LEAKS — worth an L1 lane` / `NO LEAK — path unreachable in attach mode` / `LEAKS, LOW SEVERITY — <why>`.
