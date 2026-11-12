You are an L1 agent. You own ONE regression end to end: the per-site fairness cap introduced in the last wave serialises sites, so a second site cannot acquire while the first is at its share. Fix the CODE, not the test — unless you can prove the test is wrong, in which case say so loudly with evidence.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one thing end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (full suite) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`.

=== THE REGRESSION, REPRODUCED BY ME JUST NOW ===

`timeout -k 5 200 npx tsx --test test/pool-watchdog-fairness.test.ts` fails:
```
AssertionError [ERR_ASSERTION]:
  actual:   'refused: pool queue timeout after 2000ms waiting for a "kimi" page (1 waiting, limit 8)'
  expected: 'ok'
```

The failing test is **"N concurrent acquires for one site stop at its share, and a DIFFERENT site still acquires"** — its own message is `a DIFFERENT site must still be able to acquire while the first is over its share`. The second site's acquire is being **parked as a waiter and then refused**, which is precisely the failure the per-site cap was introduced to PREVENT.

=== THE CONTEXT ===

Last wave (`src/prompt/pool.ts`, commit `4ef0dfd`) added a per-site reservation `derivePerSiteMax` — measured policy `max(1, max - 1)` — to stop one wedged site consuming the whole global ceiling, because a global `max` with no per-site reservation is what turned "4 broken sites" into "22 of 22 unanswerable" (measured: 4 wedged kimi workers starved every other site; the pool sat 4/4 busy on copilot for 4.77 hours).

A subsequent fix in the same wave moved `paceSite` off the `acquire()` registration path onto the **spawn branch only** (it used to `await` above every capacity decision, so at the default 1500 ms floor no waiter was ever registered in the caller's turn — that broke the GOAL 83 queue contract). `acquire()` is now a plain method returning a promise, and `drain()` re-acquires with an `internal` flag that skips pacing.

**YOUR JOB:** work out precisely WHY a second site is parked rather than spawning, with the actual code path. Read `acquire()`, `spawn()`, `derivePerSiteMax`, the waiter queue, and the test's own setup (what `max` the test constructs the pool with, and what the two sites are). The likely suspects, in no particular order — verify, do not assume:
- the per-site cap is being applied to TOTAL capacity rather than as a per-site sub-limit, so a site at its share blocks a DIFFERENT site;
- the global `max` check runs before the per-site check, so a pool at its global ceiling parks everything regardless of which site is asking;
- the pacing move changed when a spawn branch is reached, so the second site parks where it previously spawned;
- the test's pool `max` is small (e.g. 2) and `max(1, max-1)` leaves no room.

**THE PROPERTY THAT MUST HOLD, and it is the whole point of the per-site cap:** a wedged or saturated site degrades to ITSELF; another site can still acquire. That is what stops one bad site becoming a whole-service outage. A fix that makes the per-site cap merely defer the parking (a longer queue) rather than remove it is NOT a fix.

**DO NOT "FIX" IT BY WEAKENING THE TEST.** The test encodes the property the outage proved. If you conclude the test is wrong, you must state which specific assertion is wrong and prove the property it was written for is actually violated by the current design — and that is a strong claim, so expect to be wrong. The default answer is: the code is wrong.

Also consider, and say which you chose and why:
- making the per-site cap a real sub-limit (a site may hold at most N of the pool, but the pool as a whole may still reach `max` from other sites) — this is the honest reading of "reservation";
- versus a headroom/eviction policy (a wedged site's slot is reclaimed by the busy watchdog, freeing capacity) — note the busy watchdog already exists in this file and may already make an eviction-based answer available;
- versus a fair queue across sites (round-robin the waiters by site) so a single site cannot monopolise the queue either.

VERIFY:
- `timeout -k 5 200 npx tsx --test test/pool-watchdog-fairness.test.ts` → 0 fail, and report the count
- `timeout -k 5 250 npx tsx --test test/pool-deadline.test.ts test/pool-atomic-max.test.ts test/pool-spawn-no-leak.test.ts test/pool-refusal-truth.test.ts test/backpressure-auth-truth.test.ts` → 0 fail (these are the sibling pool contracts; run them BEFORE your change too so you can state pre-existing vs introduced)
- `timeout -k 5 200 npx tsx --test test/status-honesty.test.ts` — NOTE this file needs ~520s on its own; run it separately under a 560s bound and treat its exit 124 as its normal cost, capturing counts before the kill. It is the file that pins the queue fields on `/status`.
- `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck` → 0
- **MUTATION PROOF** for whatever pin you touch: break the property, confirm RED, restore, confirm GREEN.
- If you add a test, register it in `package.json`'s `test:unit` AND update `README.md`'s "N hermetic unit-test files" to the DERIVED count (another agent has it at 152 — re-derive, do not assume).

BOUNDS:
- ONLY modify `src/prompt/pool.ts`, `test/pool-watchdog-fairness.test.ts`, and (only if needed) the sibling pool test files named above, `package.json` (registration), `README.md` (count).
- Do NOT touch `src/prompt/http.ts`, `src/prompt/openai.ts`, `src/runtime/**`, `test/prod-live-chat-surface.test.ts`, `test/prompt.test.ts`, `test/daemon-posture.test.ts`, `test/openai-surface.test.ts`, `test/pool-refusal-truth.test.ts` (another agent has these in flight — do not create a write collision), `scripts/**`, `.brain/**`, `AGENTS.md`, `docs/**`.
- Do NOT deploy, restart the daemon, or touch the wedged production workers.

REPORT (terse, this exact shape):
- THE ROOT CAUSE: the exact code path, with file:line, and why the second site is parked rather than spawning
- THE FIX: what you changed and why you chose that mechanism over the alternatives
- WHY YOU DID NOT WEAKEN THE TEST (or, if you did, the evidence that the test was wrong — stated loudly)
- GREEN PROOF: command + counts for pool-watchdog-fairness
- NO-REGRESSION: commands + counts for the sibling pool tests, BEFORE and AFTER
- status-honesty result
- MUTATION PROOF output
- tsc / typecheck results
- HONESTY NOTE: what you could not verify — especially, you are not testing against a real browser or a real site
Do not claim anything you did not run.
