You are an L2 agent. You do EXACTLY the narrow task below. You must NOT re-plan, must NOT widen scope beyond the stated bounds, must NOT touch any file outside the allow-list. You MAY NOT spawn subagents.

REPO: /home/me/Documents/projects/ui2api  (TypeScript, node:test, ESM via tsx)

=== THE TASK ===

`test/prompt.test.ts` is HERMETIC — it starts its OWN daemon, it does NOT need the external production daemon. It has 3 FAILING tests. These 3 failures are A REAL BUG. Your job is to find the real root cause and FIX IT. You may NOT skip them, may NOT gate them off, may NOT weaken them, may NOT convert them into no-ops.

The 3 failing tests:
```
promptd exposes the engine as localhost JSON so /var/www apps can use it unchanged
promptd bearer gate: token set => 401 without/with wrong token, 200 with it
promptd without a token answers localhost requests unauthed
```

=== STEP 1 — GET THE REAL FAILURE (do not trust any summary) ===

Run:
  `timeout -k 5 200 npx tsx --test test/prompt.test.ts`

Report the ACTUAL assertion messages and stack traces, verbatim. Not a paraphrase.

=== STEP 2 — INVESTIGATE THE TWO LEADING HYPOTHESES ===

A prior agent reported `test/openai-surface.test.ts:35` failing with `ContentPartUnsupported: image_url`, and believed that failure pre-existed and was unrelated. CHECK WHETHER `test/prompt.test.ts` SHARES THAT ROOT CAUSE. Read `src/prompt/openai.ts` (1336 lines) and `test/prompt.test.ts` (266 lines) and find out.

A prior agent ALSO observed `pool.sharedBrowser is not a function` in a CI trace. CHECK WHETHER THAT IS YOUR BUG. Note: a stale `.probe/probe1.ts` scratch script (being deleted by the parent agent, NOT by you) constructed a FAKE pool object with only `acquire`/`release` — if the real `prompt.test.ts` builds its pool the same way, `sharedBrowser` would genuinely be missing. Find out whether `prompt.test.ts`'s own test-double pool satisfies the interface the code under test actually calls.

Read `src/prompt/http.ts` (handleOpenAIRoutes / the /v1 routes and the bearer gate) to understand what `prompt.test.ts` is exercising.

=== STEP 3 — FIX IT ===

If it is a real bug in the SOURCE (`src/prompt/http.ts` or `src/prompt/openai.ts`), FIX IT MINIMALLY. A test-side fix is acceptable ONLY if the test's own test-double is genuinely malformed (e.g. a hand-rolled fake pool missing a method the code legitimately requires) — in which case fix the double, but say clearly in your report that the production code was correct and the double was wrong.

If it is a real bug you CANNOT fix within the allow-list, DO NOT work around it and DO NOT skip the test. Report it precisely: `file:line` + the exact change needed + who should own it.

=== HARD RULES (breaking these is worse than leaving red) ===
1. DO NOT weaken a gate. These tests are the daemon's bearer-token gate and its JSON surface. If a test asserts that a bad token gets 401 and your change makes it stop asserting that, you have destroyed a security gate. A skip that hides a real failure is WORSE than the red you are replacing.
2. DO NOT skip, xfail, `.only`, comment out, or delete any assertion.
3. DO NOT run or restart the production promptd on port 9797 — another agent is using it.
4. If the fix makes the test pass only because you relaxed what it asserts, that is a FAILURE even though the suite is green. Say so explicitly if you are tempted.

=== ALLOW-LIST — you may ONLY modify these ===
- `test/prompt.test.ts`
- `src/prompt/http.ts` and/or `src/prompt/openai.ts` — ONLY if the real bug is there, and then MINIMALLY
- `package.json` (test:unit registration only), `README.md` ("N hermetic unit-test files" count only) — ONLY if you add a test file. Note another agent already took that count to 152 — RE-DERIVE by counting the actual files listed in test:unit, do not assume 152. If `test/doc-numbers-truth.test.ts` goes red because of that, you MUST fix the derived number.

You may READ anything. You may NOT modify anything else. In particular you may NOT touch:
`scripts/**`, `docs/**`, `.brain/**`, `AGENTS.md`, `src/prompt/pool.ts`, `src/runtime/**`, or ANY other `test/**` file.
CONCURRENTLY MODIFIED BY OTHER AGENTS — do not touch: `src/prompt/http.ts` (ANOTHER AGENT IS EDITING THIS RIGHT NOW — if your fix genuinely needs it, STOP and report the exact change needed rather than editing it, because a concurrent edit will collide), `test/openai-surface.test.ts`, `test/prod-restart-policy.test.ts`, `test/daemon-posture.test.ts`, `test/restricted-verdict-reaches-consumer.test.ts`, `test/consumer-abstraction-gate.test.ts`, `test/prod-live-chat-surface.test.ts`, `README.md`, `package.json`.

=== GIT RULE ===
NEVER run `git commit`, `git add`, `git push`, `git stash`, `git checkout`, or any broad git operation. Other agents share this worktree.

=== EVERY COMMAND CARRIES A REAL TIMEOUT ===
`timeout -k 5 <secs> <cmd>`, sized to that command's real expected duration. Exit 124 is a NAMED FAILURE you report — never silently retried. Never run the full `test:unit` suite (CI owns it); per-file bounded runs only.

=== VERIFICATION — report real numbers ===
- `timeout -k 5 200 npx tsx --test test/prompt.test.ts` → 0 failures, no skips introduced by you
- `timeout -k 5 200 npx tsx --test test/openai-surface.test.ts` → report honestly whether it is still red and why (it is another agent's file; do NOT fix it)
- `timeout -k 5 200 npx tsc --noEmit`
- `timeout -k 5 240 npm run typecheck`
- `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts test/gate-wiring.test.ts`

=== REPORT BACK (terse, this exact shape) ===
- THE ACTUAL FAILURES: verbatim assertion messages + stacks from step 1
- THE ROOT CAUSE: precise, with `file:line`
- SHARED ROOT CAUSE WITH openai-surface.test.ts:35? YES/NO + evidence
- `pool.sharedBrowser is not a function` — IS IT YOUR BUG? YES/NO + evidence
- THE FIX: what you changed, file + line, or why you could not fix it
- WHAT YOU VERIFIED: each command + its real result
- ANY REAL BUG you found and did NOT fix (file:line + exact change needed + who owns it)
- HONESTY NOTE: what you could not verify

Do not claim anything you did not run.
