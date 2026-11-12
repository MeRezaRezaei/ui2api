You are lane `l1-browser-orphan-kill`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: no launch failure may leave an orphaned Chrome holding the ProcessSingleton lock. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, found by the round N+193 friction hunt, re-confirmed still real 2026-10-05)
`src/runtime/browser.ts:537` throws while the Chrome it just detached is **still running** — `killGroup` is only registered at `:546`, i.e. AFTER the throw. So any failure between the launch and line 546 leaks a real `google-chrome` process. That orphan holds the `ProcessSingleton` lock on the chrome owner's profile, which means **every later `chrome start` on this box fails with `Failed to create … ProcessSingleton` until a human runs `pkill` by hand.** The daemon is deliberately idempotent-and-adopting precisely so this never happens, so a leaked process defeats a property this repo advertises.

Read `src/runtime/browser.ts` around the launch seam carefully first (this is `launchBrowser()`, the single seam every browser launch must go through — `AGENTS.md` says so). Establish the true order: where the child is spawned, where `killGroup` is attached, and every throw path in between.

Fix so that once a process exists, a throw on ANY later path tears it down before propagating. The correct shape is normally: register the kill immediately after the spawn resolves (or in a `try` whose `catch`/`finally` kills then rethrows), so the cleanup cannot itself be skipped by the very statement that registers it. Follow the file's existing conventions — do not invent a new process-management abstraction.

## HARD CONSTRAINTS
- You may edit ONLY `src/runtime/browser.ts`, and at most ONE test file.
- DO NOT edit `package.json` (another workstream owns it; it is dirty). Registering a new test file is the orchestrator's job. PREFER extending an existing already-registered test (look in `test/` for a chrome-daemon / browser launch / attach-mode test). New file only if truly unavoidable — say so in your report.
- DO NOT edit `src/prompt/pool.ts` (dirty, another agent is actively working in it right now), `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `src/prompt/openai.ts`, `src/prompt/registry.ts`, `test/credential-leak-gate.test.ts`, or `test/test-timeout-discipline.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- NEVER launch a real browser in a test, and never kill a Chrome this repo did not start (that rule is load-bearing elsewhere — `chrome stop` refuses, keep it that way).

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/<the file you touched>.test.ts`
4. MUTATION PROOF: revert the fix so `killGroup` is registered after the throw again, show your new test goes RED, restore, show GREEN. Quote both.
5. A SOURCE-ORDER ASSERTION in the test (the repo's own anti-vacuity style: assert on the CODE view with comments/strings blanked, not on prose — a comment quoting the bad order must not satisfy or break it), so the property is pinned structurally and a future re-flow cannot silently restore the leak.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style, one row per line): agent id `l1-browser-orphan-kill`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/runtime/browser.ts` + your test file, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append to it concurrently. Append only; never rewrite or sed the file; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `browser: register the kill before the first throw, so a failed launch leaves no orphan holding the lock`.

## REPORT BACK (≤200 words)
- the true order you found and the fix, with file:line
- the mutation runs quoted (red and green)
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
