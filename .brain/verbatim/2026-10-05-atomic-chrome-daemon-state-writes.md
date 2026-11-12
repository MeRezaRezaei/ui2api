You are lane `l1-chrome-daemon-atomic-state`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: two concurrent `chrome start` runs must not be able to record a dead pid as if it were the live daemon. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, round N+193 hunt, re-confirmed still real 2026-10-05)
`src/runtime/chrome-daemon.ts:258` and `:335` — the daemon resolves status, THEN spawns, and writes the state file with a plain non-atomic `writeFileSync`. Two interleavings, both bad:
1. **TOCTOU:** start A checks "no daemon", start B checks "no daemon", both spawn; the second overwrites the first's record, so one live Chrome becomes untracked.
2. **Dead-pid record:** A's spawned child dies immediately, but a racing B writes A's pid as `origin:"spawned"` — so the record claims a daemon whose process is gone. Then `chrome stop` will kill **nothing**, and because the daemon's own rule is "never kill a Chrome we did not start", the **live Chrome becomes unstoppable** and holds the ProcessSingleton lock, refusing every later `chrome start` until a manual `pkill`.

That second consequence is why this ranks with the browser-launch orphan: two different defects, one failure mode (an unstoppable Chrome wedging the box).

Read the file first and establish the real order and the real shape of the state write (`:53` holds the state path constant; the write sites are what you must fix). Fix with an **atomic** state write (write to a temp file in the SAME directory, then `rename` — rename is atomic within a filesystem, a truncating `writeFileSync` is not) **and** make the record reflect a child that actually exists / a status that was verified, rather than an optimistic assumption. If there is a real concurrency question (two live `start` processes), decide the shape yourself — an exclusive lock or a compare-and-swap against the observed prior state are both acceptable; pick one, justify it in the commit message, and record the decision.

## HARD CONSTRAINTS
- You may edit ONLY `src/runtime/chrome-daemon.ts`, and at most ONE test file.
- DO NOT edit `package.json` (dirty, another workstream owns it). Registering a new test file is the orchestrator's job. PREFER extending an existing already-registered test (look for a chrome-daemon test — e.g. `test/chrome-daemon*.test.ts` or `test/chrome-profile-path-truth.test.ts` or similar in `test/`). New file only if unavoidable — say so.
- DO NOT edit `src/prompt/pool.ts` (dirty, another agent is actively working in it), `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `src/prompt/openai.ts`, `src/prompt/registry.ts`, `src/runtime/browser.ts` (a parallel lane owns it right now), `test/credential-leak-gate.test.ts`, `test/test-timeout-discipline.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- NEVER kill a Chrome this repo did not start, and never launch a real browser in a test. The state file must keep its `0600` permissions after your atomic write — a temp+rename can otherwise leave a wider-mode file, so set the mode explicitly and prove it.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/<the file you touched>.test.ts`
4. MUTATION PROOF / falsification, both halves:
   (a) revert to the plain `writeFileSync` and prove your test goes RED on the atomicity property — a reader must never observe a truncated/partial state file. Show the partial-read failure concretely (e.g. by instrumenting or by a torn-write simulation), not by asserting the string "rename" appears.
   (b) prove the dead-pid record is refused: feed the state seam a child pid that is not alive and show the recorded state does not claim `origin:"spawned"` for it.
   Quote every run.
5. Assert the `0600` mode on the written state file as part of the test.
6. Hand-check: does `chromeDaemonStatus` / `stopChromeDaemon` still refuse to kill a browser the daemon did not start? That rule must be unchanged by your fix — quote the code path.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-chrome-daemon-atomic-state`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/runtime/chrome-daemon.ts` + your test file, start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append to it concurrently. Append only; never rewrite or sed the file; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `chrome-daemon: write the state atomically and never record a dead pid as spawned`.

## REPORT BACK (≤220 words)
- the true order you found, your fix, and which concurrency shape you chose and why, with file:line
- the mutation runs quoted (a) and (b)
- the 0600 assertion result
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: lane appeared stalled: session message count frozen at 17 for ~70 minutes and no writes to its own files since 08:33. Resuming in place to pick up the original task where it stopped.
