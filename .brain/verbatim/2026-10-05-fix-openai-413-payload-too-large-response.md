You are lane `l1-openai-body-cap-413`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: an oversized `/v1` request body must be refused with the daemon's 413 `payload_too_large`, not a 400 `invalid_json`. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL (real defect, found while closing its sibling — read its commit first)
Your sibling lane `f4601cb` fixed `src/prompt/openai.ts` so the `/v1` body reader has the object gate `src/prompt/http.ts:738` already has, and it reported, unfixed, exactly your item:

> `readJsonBody`'s `>2_000_000` guard rejects with a bare `Error("body too large")`, which the `/v1` error envelope answers **400 `invalid_json`** — where the daemon's equivalent path answers **413 `payload_too_large`**. A caller that exceeds the body cap is told its JSON is malformed, which is false, and a client that retries on 400 gets the same answer forever.

Read `f4601cb` (`git show f4601cb`) before you touch anything, then read `src/prompt/openai.ts` `readJsonBody` and the daemon's own body-cap handling (search `src/prompt/http.ts` for `payload_too_large` / its cap) and make the `/v1` path answer with the SAME status and code the daemon answers. One condition should be answerable one way — reuse the daemon's owned constants/message where they are exported, and mirror the shape where they are not; do not invent a third spelling.

There is a second, smaller half in the same area, reported by the same lane: the `/v1` invalid-JSON envelope has **no `code` field**. Your sibling found that adding one fails `test/openai-full-contract-truth.test.ts` because that file's `CODE_EXEMPT` list exempts the invalid-JSON case. You MAY fix that too — but it is the SECOND half; the 413 is the first. If fixing the code field requires touching that test's exemption list, do it in the same lane and say so explicitly; if it turns out to conflict with another concurrent lane, leave it and report it as the next open item with the exact conflict named.

## HARD CONSTRAINTS
- You may edit ONLY `src/prompt/openai.ts` and, only if the code-field half needs it, `test/openai-full-contract-truth.test.ts`.
- DO NOT edit `package.json` (dirty, another workstream owns it). Both openai test files already exist and are already registered — extend, never create.
- DO NOT edit `src/prompt/pool.ts` (dirty, another agent is actively working in it), `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/profile-ingest.ts`, `src/prompt/registry.ts`, `src/runtime/browser.ts` (a parallel lane owns it), `src/runtime/chrome-daemon.ts` (a parallel lane owns it), `test/credential-leak-gate.test.ts`, `test/test-timeout-discipline.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- Do NOT weaken or delete an assertion to get green.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit`
3. `timeout -k 5 420 node --import tsx --test test/openai-full-contract-truth.test.ts test/openai-surface.test.ts`
4. The neighbouring contract gates, which must stay green: `timeout -k 5 500 node --import tsx --test test/gate-wiring.test.ts test/doc-numbers-truth.test.ts` (plus any other openai-adjacent gate you find by grepping the test dir for `openai`).
5. MUTATION PROOF: with the cap exceeded, assert **413 + `payload_too_large`** and NOT 400 `invalid_json`; then revert and show the test goes RED with the old 400, restore, show GREEN. Quote both. Also assert the 413 body does not echo the request payload back (that would be a reflection/echo hazard on a 413) — prove it by inspection if asserting it is awkward, and say which.
6. Hand-check the boundary: is the cap compared BEFORE parsing (it must be — parsing a 2 MB+ body is the cost the cap exists to avoid), and is the limit the SAME number as the daemon's? If the two caps differ, say so and decide which is right rather than silently matching one.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-openai-body-cap-413`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/openai.ts` (+ `test/openai-full-contract-truth.test.ts` if needed), start time (ISO), status `running`. Flip to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append to it concurrently. Append only; never rewrite or sed the file; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `openai: an oversized /v1 body is 413 payload_too_large, not 400 invalid_json`.

## REPORT BACK (≤220 words)
- the daemon's cap answer you mirrored, with file:line on both sides, and whether the two limits agree
- whether the code-field half landed, or the exact conflict that blocked it
- the mutation runs quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: lane appeared stalled: session message count dropped to 0 and no writes to its own files since 08:36. Resuming in place to pick up the original task where it stopped.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: lane session dropped to 0 messages again with no writes to its own files since 10:01; resuming in place to finish verification and commit.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: lane was canceled mid-verification; its uncommitted residue is in src/prompt/openai.ts and test/openai-full-contract-truth.test.ts. Resuming in place so it finishes its own task.
