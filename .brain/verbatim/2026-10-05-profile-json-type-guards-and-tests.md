You are lane `l1-infocache-type-guard`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the profile-ingest identity reader must be guarded by TYPE everywhere it reads untrusted Chrome-profile JSON, not just in the one place already fixed. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, found while closing its sibling)
Your sibling lane fixed ONE instance of this class in commit `d7f1d3c`: `src/runtime/profile-ingest.ts:242` used `prefs?.account_info?.find(...)`, where optional chaining guards ABSENCE but not wrong TYPE — a scalar `account_info` threw `account_info.find is not a function` (reproduced live), and because the callers sit after the temp copy but BEFORE the vault write, `profile add-all` aborted mid-loop with earlier accounts already written = a partial write. That one is now `Array.isArray`-guarded.

**The same class survives one read over:** `Local State.profile.info_cache` is read unguarded — a scalar there makes `cache["Default"]` / `Object.values(...)` degrade to `undefined` rather than crash, so it does not abort; it silently yields a **wrong or empty identity**, which then lands in the vault as an account slug. A wrong identity in the vault is worse than a crash for this repo's stated invariants (honest verdicts, no fabricated state).

Audit `src/runtime/profile-ingest.ts` (and its immediate helpers) for EVERY read of a field out of the untrusted on-disk Chrome profile — `Local State`, `Preferences`, `account_info`, `info_cache`, `profile.info_cache`, anything similar — and guard each one by TYPE with `Array.isArray` / a typeof check, degrading to the existing honest fallback rather than throwing. Do NOT use try/catch; the sibling proved the shape. Where a fallback does not yet exist, prefer the *existing* fallback convention in the file over inventing a new identity shape — read the code first and follow what is there.

## HARD CONSTRAINTS
- You may edit ONLY `src/runtime/profile-ingest.ts`, and at most ONE test file. `test/profile-ingest.test.ts` already exists, is already registered in package.json, and already carries your sibling's 12 cases — EXTEND IT rather than creating a new file. Do not edit any other test file.
- DO NOT edit `package.json` (dirty, another workstream owns it).
- DO NOT edit `src/prompt/pool.ts` (dirty, another agent is actively working in it), `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/openai.ts`, `src/prompt/registry.ts`, `src/runtime/browser.ts` (a parallel lane owns it), `src/runtime/chrome-daemon.ts` (a parallel lane owns it), `test/credential-leak-gate.test.ts`, `test/test-timeout-discipline.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- NEVER read from or write to the real `data/` vault on this box, and never touch `data/sessions/**`. Your tests must use temp fixtures only.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/profile-ingest.test.ts`
4. The caller suites, which are the ones that prove no partial write and no abort:
   `timeout -k 5 420 node --import tsx --test test/profile-scan.test.ts test/profile-add-all.test.ts test/xhost-capture.test.ts` (adjust names to what exists on disk — list them first).
5. MUTATION PROOF for each guard you add: revert it and show the new case goes RED, restore, show GREEN. Quote both for at least the info_cache guard.
6. State the honest identity each malformed shape now yields, one line per shape — "degrades to X" is the expected answer, "throws" is a failure.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-infocache-type-guard`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/runtime/profile-ingest.ts` + `test/profile-ingest.test.ts`, start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append to it concurrently. Append only; never rewrite or sed the file; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `runtime: guard every untrusted profile read by type, so a malformed cache degrades instead of forking an identity`.

## REPORT BACK (≤200 words)
- every untrusted read you found and what it now yields when malformed, with file:line
- the mutation runs quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: lane appeared stalled: session message count dropped to 0 and no writes to its own files since 08:36. Resuming in place to pick up the original task where it stopped.
