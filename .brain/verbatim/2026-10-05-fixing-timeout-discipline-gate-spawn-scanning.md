You are lane `l1-timeout-gate-unblind`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: make the test-timeout discipline gate actually able to fail. You must NOT expand into a neighbouring goal, must NOT re-decide the goal, must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research or a test-writing slice; anything you nest is L2 and does exactly the narrow thing asked without widening.

## THE GOAL (real defect, already MEASURED by the orchestrator — the gate is blind)
`test/test-timeout-discipline.test.ts:203` is the gate that guarantees every `spawn`/exec-family subprocess in `test/**` is killed and every spawned CLI child gets a bounded SIGKILL. It is defeatable in exactly the class it exists for:
- it reads `code.slice(c.end, c.end + 1200)` — a fixed 1200-character window from the end of the spawn call
- it then asks an UNANCHORED `/\.kill\(/` whether a kill exists in that window

Consequences, both measured live: (a) a `spawn` that is never killed is vouched for by a DIFFERENT child's `.kill(` just 40 characters away — `scanSource` returned `[]` for a genuinely unbounded spawn and the gate still passed; (b) a kill 1400 characters later is invisible, so the window truncates a real kill.

Fix the scan so it is anchored to the construct it is actually judging: parse/find the spawn (and the exec-family) call's own balanced extent, then require the kill/signal/SIGKILL discipline within THAT construct's real bounds — not a fixed char window and not a regex that can match a neighbouring child's kill. Use the file's existing parsing approach if it has one; if it does not, a small balanced-paren/brace scanner over the file text is fine (no new dependencies without checking package.json first — and you must NOT edit package.json, see below).

## HARD CONSTRAINTS
- You may edit ONLY: `test/test-timeout-discipline.test.ts`. You may ADD at most ONE new test file if you need a separate falsification fixture.
- DO NOT edit `package.json` (another workstream owns it — it is dirty). Registering a new test file in an npm script is the orchestrator's job. Prefer keeping everything inside `test/test-timeout-discipline.test.ts`. If a new file is truly needed, say so explicitly in your report.
- DO NOT edit `src/prompt/pool.ts`, `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, or `test/credential-leak-gate.test.ts` — other agents are actively working in those.
- DO NOT `git add -A`. Stage explicit paths only; re-check `git status --short` immediately before committing.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes).
Every command carries a real timeout sized to its real expected duration. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/test-timeout-discipline.test.ts`
4. THE MUTATION PROOF, which is the whole point of this lane. Build the two exact falsification cases the orchestrator measured and show the gate now goes RED on both:
   (a) an unbounded spawn immediately followed by a DIFFERENT child's `.kill(` ~40 chars later — the gate MUST flag it
   (b) a real kill 1400+ characters after the spawn — the gate MUST still accept it (not falsely flag), i.e. no over-correction into false positives
   Demonstrate (a) against the OLD logic and the NEW logic so the improvement is visible, then restore and re-run the suite green. Quote all three runs.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style) with: agent id `l1-timeout-gate-unblind`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/test-timeout-discipline.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: anchor the timeout-discipline kill scan to the spawn it judges`.

## REPORT BACK (≤200 words)
- the exact defect and your fix, with file:line
- the three mutation runs quoted (old-red / new-red on (a) / new-accepts on (b))
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- your child_conversation_id if you have it

Do not ask questions. Do not re-plan. Do not wait for approval.
