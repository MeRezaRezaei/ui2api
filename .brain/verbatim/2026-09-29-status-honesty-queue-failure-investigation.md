REPO: /home/me/Documents/projects/ui2api (TypeScript, ESM, node:test via tsx)

CHILD LEVEL: L2. You do EXACTLY the narrow investigation below and report one answer. You must NOT edit any file. You must NOT widen scope, must NOT propose or start other work, must NOT run the full test suite.

You MAY nest if you find a genuinely separable sub-question, but you almost certainly will not need to.

BOUNDS ON EVERY COMMAND: every command must be `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure to report, never a retry loop. Per-file test runs only; NEVER `npm test` or `npm run test:unit` (CI owns that — it is a 30-min suite). NEVER run git commit/add/push/stash/checkout.

IMPORTANT: a full run of this file takes ~520s. I have ALREADY got one running in the background writing to /tmp/status-honesty-work.txt — read that file if it has finished, but do NOT start a second concurrent 520s run of the same file (it will contend). If you need your own run, run ONLY the single named test with `--test-name-pattern`.

THE CONTEXT: test/pool-deadline.test.ts pins the GOAL 83 queue contract. I have diagnosed the sibling file's root cause: `ChatPool.acquire()` (src/prompt/pool.ts) begins with `await this.paceSite(siteId)`, which introduces an async/microtask boundary, so a waiter is no longer pushed onto `this.waiters` SYNCHRONOUSLY. The GOAL 83 tests assert `pool.queued === 1` IMMEDIATELY (synchronously) after calling `pool.acquire("gemini")` without awaiting a tick, so they observe 0. That is the proven cause of the 4 pool-deadline failures (all four quote "the over-capacity request must be parked, not dropped" / "status must report the parked request" with actual 0, expected 1 or 2).

test/status-honesty.test.ts has 2 GOAL 87 tests that fail for what I strongly suspect is the SAME root cause:
- "pool saturated … visible on /requests"
- "/status exposes the GOAL 83 queue fields…"

YOUR INVESTIGATION:
1. Read test/status-honesty.test.ts in full. Quote (with line numbers) the exact two failing tests' bodies.
2. For each, determine PRECISELY whether it depends on the same synchronous-park behaviour — i.e. does it call `pool.acquire(...)` and then read `pool.queued` / hit `/status` / `/requests` without letting a microtask tick? Show the code.
3. Establish whether the 2 status-honesty failures have ANY OTHER cause beyond the pacing async boundary — e.g. the test drives a real daemon and depends on a timeout that now behaves differently, or depends on a field name. Use `--test-name-pattern` to run ONLY those two tests (bounded, e.g. `timeout -k 5 200 npx tsx --test --test-name-pattern "pool saturated" test/status-honesty.test.ts`) and quote the ACTUAL assertion messages verbatim. Do NOT paraphrase.
4. Check /tmp/status-honesty-work.txt (may still be running; check with `timeout -k 5 10 tail -c 4000 /tmp/status-honesty-work.txt`) for the aggregate counts and the verbatim failure messages for those two tests, and report the totals (tests/pass/fail/suites).
5. Also determine: does src/prompt/http.ts's `/status` and `/requests` handler surface the GOAL 83 queue fields (queued, maxWaiters) directly from pool.status()? Quote the http.ts lines. This tells me whether any http.ts change is implicated — I need to know if the failure is purely pool-side.

Report findings only, as a compact structured answer with file:line evidence and VERBATIM assertion messages. State clearly for each of the 2 tests: "same root cause as pool-deadline (pacing async boundary)" or "DIFFERENT root cause: X".
