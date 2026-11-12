You are lane `l1-openai-body-gate`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: give the `/v1` body reader the same object gate the daemon's `/prompt` reader already has, and prove it. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, same class the daemon was already fixed for)
`src/prompt/openai.ts:1390` — the `/v1` (OpenAI-compatible) request body reader lacks the object gate that `src/prompt/http.ts:738` already has. With `body === null` (or a non-object JSON body) the path reaches `Boolean(body.stream)` and throws an unhandled `TypeError`, which surfaces as a **500** instead of the **named 400** the daemon path returns. This is the GOAL-145 defect class, unfixed on this path.

Fix it by mirroring the EXISTING gate at `src/prompt/http.ts:738` — read that code and follow its shape, naming and refusal text conventions exactly rather than inventing a new one. Do not refactor the daemon path.

## HARD CONSTRAINTS
- You may edit ONLY `src/prompt/openai.ts`, and at most ONE test file.
- DO NOT edit `package.json` (dirty, owned by another workstream). Registering a new test file in an npm script is the orchestrator's job. PREFER extending an existing already-registered test (look for one covering the `/v1` OpenAI surface — e.g. a `test/openai*.test.ts` or a v1/chat-completions test). Create a new file only if truly unavoidable, and say so in your report.
- DO NOT edit `src/prompt/pool.ts`, `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `test/credential-leak-gate.test.ts`, or `test/test-timeout-discipline.test.ts` — other agents are actively working in those files.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/<the file you touched>.test.ts`
4. MUTATION PROOF: with the gate present, assert a `null` / non-object body yields the NAMED 400 and never a 500; then remove the gate, re-run and show the test goes RED with the old `TypeError`/500 behaviour; then restore and re-run green. Quote both.
5. Also hand-check: confirm the 400 carries a client-safe message and does not leak a stack or internal detail into the response body.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-openai-body-gate`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/openai.ts` + your test file, start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `openai: gate the /v1 body reader so a null body is a named 400, not a 500`.

## REPORT BACK (≤200 words)
- the fix, file:line, and how it matches http.ts:738
- the mutation runs quoted (red and green)
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- your child_conversation_id if you have it

Do not ask questions. Do not re-plan. Do not wait for approval.
