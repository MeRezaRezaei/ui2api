You are an L1 agent owning ONE slice of GOAL 156 in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx).

CHILD LEVEL: L1. You own exactly the slice below end to end: plan it, edit the files, run bounded local checks, write a hermetic mutation-proven test. You MUST NOT expand into any neighbouring slice, MUST NOT re-plan or re-decide GOAL 156, and MUST NOT touch any file outside the ones named in YOUR SLICE (other L1 agents own those concurrently and a write collision destroys their work). You MAY spawn your own L2 subagents for narrow sub-tasks, but only for files inside your own slice.

THE OPERATING DOCTRINE — obey it, it is not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full test suite, builds) belongs in GitLab CI via `glab`, never a blocking terminal. For THIS slice, per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`, sized to that command's real expected duration. Exit 124 is a NAMED failure you report, never a silent retry loop.
4. Never ask a question that has an answer in the code, docs, or the environment. Find it and print it. Decide engineering details yourself.
5. Every agent knows its level. You are L1; your children are L2 and do exactly the narrow thing you ask.
6. If you summon a subagent, you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until every task is terminal. A spawned-and-uncollected agent is a silent result.

=== YOUR SLICE: CAUSE A, FIX #1 — BOUND THE READ, NOT THE LOOP ===

THE BUG (measured, with citations — these are real, verify them yourself before editing):
- `src/runtime/dom-primitives.ts` exports `awaitAnswerFromReads(read, opts, baseline)` around line 175-200. Its loop is `while (!stable && Date.now() - t0 < timeoutMs) { const region = await read(); ... }`. It bounds the POLL LOOP only. The awaited `read()` — which is `readAnswerRegionFromPage(p, selector)` → `page.evaluate(...)`, an RPC to the browser's CDP endpoint — has NO timeout. Nothing in `src/` sets a Playwright page default timeout (`grep -rn setDefaultTimeout src/` returns zero hits). A single `page.evaluate` that never returns hangs the loop forever.
- The consequence chain, already measured live: `driver.ask()` never settles → `pool.release()` is never reached (the release-on-throw paths DO work; a hang cannot throw) → the pool slot is lost PERMANENTLY. Observed `busyMs` climbing 282s → 333s → 1569s and never releasing, with the pool shrinking 4 → 2.
- `UI2API_REQUEST_TIMEOUT_MS` (300s) is a `Promise.race` that only sends a 504 to the client; it cannot cancel the driver, so it converts a visible hang into silent permanent slot loss.

YOUR TASK:
1. Make the READ bounded, not the loop. In `awaitAnswerFromReads`, race each `read()` against the remaining budget so a never-resolving read ends the ask with an honest, NAMED outcome rather than hanging forever. Preserve the existing return contract `{ text, chunkCount, doneReason }` and the existing `AnswerDoneReason` values — read the type first and do NOT invent a new value unless the type genuinely cannot express "the read itself timed out"; if you do add one, name it for what it is (`read-timeout` or similar) and update every consumer that switches on `doneReason` (grep for `doneReason` across `src/` and `test/`). A timeout that returns the last known good text with an honest doneReason is correct; a timeout that returns text it did not read is a fabrication and is forbidden.
2. Be careful about a real hazard: a rejected/abandoned `read()` promise whose underlying `page.evaluate` is still in flight. Make sure a timed-out read cannot later resolve into state that corrupts a SUBSEQUENT ask (the per-ask freshness baseline in `snapshotBaseline` is what protects against stale echo — a late-arriving read must not be able to write into the next ask's baseline). Reason about this explicitly and state your reasoning in a comment.
3. Write a hermetic test in a NEW file `test/answer-read-timeout.test.ts`:
   - a `read` that NEVER resolves must cause `awaitAnswerFromReads` to RETURN within a small bound (pass a small `timeoutMs`, e.g. 300-600ms; assert with a generous wall-clock ceiling) with an honest doneReason and no fabricated text;
   - a read that resolves slowly but within budget must still work normally (no regression on the happy path);
   - a normal read sequence that stabilises must still return `doneReason: "stable"` and the correct text.
   This test MUST be RED against the current unfixed code and GREEN after your fix. Prove it: run it before the fix (record the outcome — it should hang until the test timeout, so run it with `timeout -k 5 60` and expect a timeout/exit 124 as the RED proof), then after. Report both.
4. Add a `MUTATION:` proof: temporarily revert the core bound in a scratch copy (or comment it out), confirm the test goes RED, restore. Report the mutation output.

BOUNDS AND CONSTRAINTS:
- ONLY touch: `src/runtime/dom-primitives.ts` and the new `test/answer-read-timeout.test.ts`. If you find that a `doneReason` consumer in another file must change, DO NOT edit it — report exactly which file and line and what change is needed, and the orchestrator will route it.
- Do NOT touch `src/prompt/pool.ts`, `src/prompt/http.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `test/prod-live-chat-surface-probe.test.ts`, or anything under `scripts/`. Other agents own those right now.
- Do NOT run the full `npm run test:unit` or `npm test` — another agent and CI do that. Run ONLY your new test file, e.g. `timeout -k 5 120 npx tsx --test test/answer-read-timeout.test.ts` (check how the repo invokes single test files — look at package.json scripts and an existing test file's imports; the repo uses node:test). Also run `timeout -k 5 180 npx tsc --noEmit` and report the result.
- Every command gets a real `timeout -k 5 <secs>` prefix.

REPORT BACK (this exact shape, terse):
- FILES CHANGED (path + one line each)
- RED PROOF: the exact command + its outcome BEFORE the fix
- GREEN PROOF: the exact command + its outcome AFTER the fix
- MUTATION PROOF: command + outcome with the fix reverted
- tsc --noEmit result
- ANY CROSS-SLICE DEPENDENCY you found but did NOT fix (file:line + the exact change needed)
- HONESTY NOTE: anything you could not verify, and any place where you are reporting a claim you did not measure
Do not claim anything you did not run. Evidence or it did not happen.
