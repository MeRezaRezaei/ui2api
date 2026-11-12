You are lane `l1-profile-ingest-array-guard`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: fix the wrong-type crash in profile ingest and prove it. You must NOT expand into a neighbouring goal, must NOT re-decide the goal, must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research or a test-writing slice, but anything you nest inherits level L2: it does exactly the narrow thing asked and does not widen.

## THE GOAL (real defect, already reproduced live by the orchestrator)
`src/runtime/profile-ingest.ts:241` uses optional chaining to guard ABSENCE, not wrong TYPE:
`prefs?.account_info?.find(...)` throws `account_info.find is not a function` when `account_info` is a scalar (string/number/object) instead of an array.
Its callers — `src/runtime/profile-scan.ts:534` and `src/runtime/xhost-capture.ts:230` — sit AFTER the temp copy but BEFORE the vault write, so `ui2api profile add-all` aborts mid-loop with earlier accounts already written = a PARTIAL WRITE.

Fix it with `Array.isArray(...)` (or an equivalent type check), NOT try/catch. Read the surrounding code first and match the file's existing conventions.

## HARD CONSTRAINTS
- You may edit ONLY: `src/runtime/profile-ingest.ts`, and at most ONE test file.
- DO NOT edit `package.json` (another workstream owns it — dirty). Registering a new test file in an npm script is the orchestrator's job. Therefore: PREFER extending an existing already-registered test file (look in `test/` for one covering profile ingest / vault integrity, e.g. `test/session-store.test.ts` or a vault test). Only create a new `test/*.test.ts` if truly unavoidable, and say so explicitly in your report.
- DO NOT edit `src/prompt/pool.ts`, `src/cli.ts`, `src/runtime/dom-primitives.ts`, or `test/credential-leak-gate.test.ts` — another agent is actively working in those files right now.
- DO NOT `git add -A`. Stage explicit paths only.
- Before committing: `git status --short` and confirm every staged path is one of YOUR files.

## VERIFICATION — you must run these, and quote the real output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes).
Every command carries a real timeout, sized to its real expected duration. Exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/<the test file you touched>.test.ts`
4. A NEGATIVE CONTROL / falsification, which is the part that makes this a fact rather than a claim: prove your new test actually goes RED when you revert the fix (mutation-prove it), then restore the fix and re-run green. Quote both runs.

Also hand-check the partial-write claim yourself: confirm from the code path that the guard sits before the vault write and that a scalar `account_info` now yields a named refusal rather than an abort.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one line to `.brain/agent-registry.md` (the file at the repo root, table style, one line per row) with: agent id `l1-profile-ingest-array-guard`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/runtime/profile-ingest.ts` + your test file, start time (ISO), status `running`. Then, when finished, flip that same row's status to `done` with what you proved. Do this BEFORE your first read — a lane that reads first and registers later can die in the gap and leave nothing behind.

## COMMIT
Work briskly and commit EARLY (after verification passes) with a message in this repo's style: lowercase, imperative, e.g. `runtime: guard account_info by type, not by absence (profile add-all partial write)`.

## REPORT BACK (concise, ≤200 words)
- the exact fix and its file:line
- the falsification run output (both red and green), quoted
- the tsc/test exits
- the commit sha
- anything you found but did NOT fix (one line each)
- your child_conversation_id if you have it

Do not ask questions. Do not re-plan. Do not wait for approval. If something in your scope turns out to be bigger than one slice, do the smallest correct part and report the rest.
