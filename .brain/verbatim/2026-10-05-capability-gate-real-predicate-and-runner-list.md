You are lane `l1-capability-gate-real-predicate`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: make the capability critical-path gate certify the REAL predicate instead of a private copy of it. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (two gates certifying a private copy — already MEASURED by the orchestrator)
`test/capability-untested-critical-path.test.ts` cannot catch the class it exists for, in two distinct ways:

**(a) `isGuarded` at `:412` RE-IMPLEMENTS the real predicate at `:353`.** So weakening only the REAL corpus predicate left the test named "mutation proof: the wall guard is load-bearing" **GREEN**. A gate that vouches for a copy is not a gate.
Fix: derive the check from the real one — export/extract the single source of truth so there is exactly ONE implementation, or (if the real predicate lives in `src/` and cannot be imported cleanly) make the test read the real predicate's structure directly so the two cannot drift. Note that `capability-untested-critical-path.test.ts` already has a sibling pin at `:434` that derives from `runnerFiles()` — follow that established in-file pattern.

**(b) `CHAT` at `:339-342` is TEN HAND-TYPED NAMES.** A NEW chat runner carrying the same defect passes the gate. Measured: exit 0, 12 pass / 0 fail. Fix: derive the chat-runner list from the real source of truth (the same way `:434` derives its list), so a new runner is covered automatically.

## HARD CONSTRAINTS
- You may edit ONLY `test/capability-untested-critical-path.test.ts`. If (a) genuinely cannot be fixed from the test file alone because the real predicate must be exported from `src/`, then also edit THAT ONE `src/` file and name it explicitly in your report — and prefer the smallest possible change there (an export, not a rewrite).
- DO NOT edit `package.json` (dirty, another workstream owns it). Keep everything inside the one test file; do not create new test files.
- DO NOT edit `src/prompt/pool.ts`, `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `src/prompt/openai.ts`, `src/prompt/registry.ts`, `test/credential-leak-gate.test.ts`, or `test/test-timeout-discipline.test.ts` — other agents are actively working in those files right now.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- Do NOT weaken or relax an assertion to get green.

## VERIFICATION — run these and quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/capability-untested-critical-path.test.ts`
4. THE FALSIFICATIONS — this lane is worthless without both, and they are the exact ones that passed when they should not:
   (a) weaken ONLY the REAL wall-guard predicate (leave the test's copy untouched) → the gate MUST now go RED. Previously: GREEN. Quote both the before behaviour and the after.
   (b) add a NEW chat runner file carrying the same defect (create it temporarily, in a scratch location or temporarily in the runner dir, and REMOVE it afterwards — never commit it) → the gate MUST go RED. Previously: exit 0. Quote both.
   Then restore everything and re-run green.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-capability-gate-real-predicate`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/capability-untested-critical-path.test.ts`, start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: certify the real capability wall-guard predicate and derive the chat runner list`.

## REPORT BACK (≤250 words)
- the fix for (a) and for (b), with file:line, and whether a `src/` export was needed
- all four falsification runs quoted (weak-real-predicate red before/after; new-runner red before/after)
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- your child_conversation_id if you have it

Do not ask questions. Do not re-plan. Do not wait for approval.
