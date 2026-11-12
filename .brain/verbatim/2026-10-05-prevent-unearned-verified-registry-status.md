You are lane `l1-registry-status-provenance`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: stop the runtime registry from publishing an UNEARNED `verified` status. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, honesty-class)
`src/prompt/registry.ts:983` — any string passes straight through as a package `status`, so a package whose `manifest.json` (or metadata) claims `status: "verified"` with **no verification record behind it** is published through `GET /registry` (and `/capabilities/<site>`) as an *earned* classification. This repo's core rule is that nothing is claimed without evidence; an unearned `verified` is a fabricated capability claim on the consumer surface every external tool reads.

Fix it so a `verified` classification must be backed by a real record, using the evidence the repo ALREADY has. Investigate first: the packages carry `session.lock.json` (capture date/source) and `metadata.json`, and there is an existing honest-status vocabulary already used across the surface — e.g. `verified` / `unverified-candidate` / `dormant` / `dead-end` (see `.brain/verbatim-goals.md` and the status notes in `AGENTS.md`). Derive the rule from what the packages actually contain rather than inventing a new field; if a package genuinely carries a verification record (a manifest flag, a dated evidence entry), `verified` must still pass.

## HARD CONSTRAINTS
- You may edit ONLY `src/prompt/registry.ts` and at most ONE test file. If the honest derivation genuinely requires reading a shared helper, prefer duplicating a SMALL check over editing a shared file.
- DO NOT edit `package.json` (dirty, another workstream owns it). Registering a new test file in an npm script is the orchestrator's job. PREFER extending an existing already-registered registry/contract test (there are several — e.g. `test/registry-contract-hub-truth.test.ts`, `test/registry-doc-truth.test.ts`). New file only if unavoidable, and say so.
- DO NOT edit `src/prompt/pool.ts`, `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `src/prompt/openai.ts`, `test/credential-leak-gate.test.ts`, or `test/test-timeout-discipline.test.ts` — other agents are actively working in those.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- Do NOT weaken or delete an existing gate to make things green.

## VERIFICATION — run these and quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/<the file you touched>.test.ts`
4. `timeout -k 5 420 node --import tsx --test test/registry-contract-hub-truth.test.ts test/registry-doc-truth.test.ts test/capability-dispatch.test.ts` — these are the siblings most likely to catch an over-correction; they must stay green.
5. MUTATION PROOF: construct a package fixture claiming `status:"verified"` with NO backing record and show it now surfaces as an honest unearned status (and that a genuinely verified one still surfaces as `verified`). Revert the fix, show the test goes RED, restore, re-run green. Quote all runs.
6. REPORT THE BLAST RADIUS honestly: how many of the 33 real packages in `capabilities/` change status under your rule. If your rule demotes real, legitimately-verified packages, that is a signal your derivation is wrong — say so and fix the rule rather than shipping it.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-registry-status-provenance`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/registry.ts` + your test file, start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `registry: a verified status must be backed by a record, not asserted by the manifest`.

## REPORT BACK (≤250 words)
- the rule you derived and the evidence it reads, file:line
- the mutation runs quoted
- the honest blast radius over the 33 real packages (count + names of any that changed)
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- your child_conversation_id if you have it

Do not ask questions. Do not re-plan. Do not wait for approval.
