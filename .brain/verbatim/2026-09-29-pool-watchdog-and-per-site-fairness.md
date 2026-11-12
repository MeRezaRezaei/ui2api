You are an L1 agent owning ONE slice of GOAL 156 in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx). A previous attempt at this exact slice was killed by the delegation surface after 60 seconds having written nothing, so nothing of it survives — you start from the current tree state, which is clean for your files.

CHILD LEVEL: L1. You own exactly the slice below end to end. You MUST NOT expand into a neighbouring slice, MUST NOT re-plan or re-decide GOAL 156, and MUST NOT touch any file outside the ones named in YOUR SLICE (three other L1 agents are working in `src/runtime/dom-primitives.ts`, `test/prod-live-chat-surface-probe.test.ts`, and `scripts/ops/*` right now; a write collision destroys their work). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — obey it, it is not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite, build) belongs in GitLab CI via `glab`, never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`, sized to that command's real expected duration. Exit 124 is a NAMED failure you report, never a silent retry loop.
4. Never ask a question whose answer is in the code, docs, or environment. Find it and print it. Decide engineering details yourself.
5. Every agent knows its level. You are L1; your children are L2 and do exactly the narrow thing you ask.
6. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until every task is terminal. Work efficiently and steadily — do not spend your first minutes on exploration you could do with a single grep.

=== YOUR SLICE: CAUSES A#2 + B — THE POOL WATCHDOG AND PER-SITE FAIRNESS ===

THE BUGS (measured live against the running service; citations are real — verify each with a grep before you edit):

(A#2) NOTHING WATCHES A WEDGED WORKER. In `src/prompt/pool.ts`:
- `sweep()` has `if (w.busy) continue; // in use: never evicted mid-request`. A worker whose in-flight request will never finish is skipped forever.
- The `PoolWorker` shape already carries a busy-since timestamp (find the exact field name — grep `busy` in pool.ts) and `sweep()`/`/status` FORMATS it, but nothing READS it to act.
- Measured consequence: a driver hang (an unbounded `page.evaluate` that never returns — a separate agent is fixing that half) makes `driver.ask()` never settle, so `pool.release()` is never reached and the slot is lost FOREVER. `busyMs` climbed 282s → 333s → 1569s across two independent wedge events, and the pool SHRANK 4 → 2 during the first: the capacity loss is permanent, not transient. A throw cannot leak a slot; only a hang can.
- A related FALSE CLAIM elsewhere: `src/prompt/http.ts` around lines 1331-1333 carries a comment saying the pool "is still released by its own handler" when `UI2API_REQUEST_TIMEOUT_MS` fires. That is FALSE — the timeout is a `Promise.race` that only sends a 504 and cannot cancel the driver. DO NOT edit http.ts (not yours). Report the exact line and the wording that must change.

(B) CROSS-SITE HEAD-OF-LINE BLOCKING. `max` is a GLOBAL ceiling (see `resourceMax()` and the `max` field) with NO per-site reservation; the `perSite` accounting is REPORTING-ONLY. Four wedged workers for one site therefore starve every other site — this is what turned "4 broken sites" into "22 of 22 unanswerable". Also `waiterTimeoutMs` (240s) is set ABOVE the request timeout (300s), so the queue cannot out-refuse the work it waits for.

YOUR TASK:
1. `busySince` watchdog: a worker busy beyond a bound STRICTLY BELOW the request timeout is reclaimed and its slot returned, so a wedge costs ONE request instead of the pool's lifetime. Derive the bound from the request-timeout source of truth rather than typing a second number — grep for `UI2API_REQUEST_TIMEOUT_MS` across `src/` to find how it is read and whether pool.ts can see it. If the pool does not currently know it, export ONE shared constant from pool.ts and report the wiring http.ts would need. The reclamation must be HONEST: report it as a named event in the existing `SweepReport` shape (it carries `checked`/`evicted`/`respawned`/`respawnFailed`/`sites`/`note`) — extend additively if you need a distinct counter, and grep every consumer of `SweepReport` in `src/` and `test/` first so you do not break a shape.
2. Per-site fairness: one site must no longer be able to consume the entire global ceiling. Implement a per-site reservation derived from `max`, so a wedged or slow site degrades to ITSELF rather than the whole service. Prefer a DERIVED constant over a new env knob: this repo machine-pins its `UI2API_*` knob table (`AGENTS.md` + `test/ci-contract-knob-cites.test.ts`), and a new knob needs a documented row while a documented-but-unread knob also fails. If you do add a knob, you must also add its AGENTS.md row — but the derived-constant route is cheaper and safer, and is the recommended choice. State the policy in a comment.
3. `waiterTimeoutMs < requestTimeoutMs` must be DERIVED and self-consistent, not two hand-typed numbers. Prove the relation holds after your change, including under env override.
4. Hermetic tests in a NEW file `test/pool-watchdog-fairness.test.ts`:
   - a worker busy longer than the bound IS reclaimed by the sweep; one busy briefly is NOT;
   - the per-site cap holds: N concurrent acquires for one site never exceed the derived share, while a DIFFERENT site can still acquire;
   - the waiter/request-timeout relation holds by construction;
   - non-vacuity: the test FAILS if the watchdog is removed (see the mutation proof).
   FIRST read `test/pool-deadline.test.ts` and any other existing pool test and follow their pattern for driving `ChatPool` (it takes a driver/browser factory seam). NEVER launch a real browser in a unit test.

BOUNDS AND CONSTRAINTS:
- ONLY touch: `src/prompt/pool.ts` and the new `test/pool-watchdog-fairness.test.ts`. If a consumer in another file must change, DO NOT edit it — report file:line + the exact change and the orchestrator will route it.
- Do NOT touch `src/runtime/dom-primitives.ts`, `src/prompt/http.ts`, `src/prompt/openai.ts`, `src/prompt/registry.ts`, `AGENTS.md`, `test/prod-live-chat-surface-probe.test.ts`, or anything under `scripts/` or `capabilities/`. Other agents own those right now.
- Do NOT run the full `npm run test:unit` or `npm test`. Run only your new test plus any EXISTING pool test you might have broken, e.g. `timeout -k 5 150 npx tsx --test test/pool-watchdog-fairness.test.ts test/pool-deadline.test.ts` (check how the repo invokes single files — read package.json scripts and an existing test's imports; node:test). Also run `timeout -k 5 180 npx tsc --noEmit` and report.
- Every command gets a real `timeout -k 5 <secs>` prefix.

REPORT BACK (this exact shape, terse):
- FILES CHANGED (path + one line each)
- THE POLICY you derived for the per-site cap and the watchdog bound, and WHY those numbers (one short paragraph)
- GREEN PROOF: exact command + outcome for the new test
- NO-REGRESSION PROOF: exact command + outcome for the existing pool tests you ran
- MUTATION PROOF: exact command + outcome with the watchdog removed, confirming the test goes RED
- tsc --noEmit result
- CROSS-SLICE DEPENDENCIES found but NOT fixed (file:line + exact change needed), including the false comment in http.ts
- HONESTY NOTE: anything unverified, and any claim you did not measure
Do not claim anything you did not run. Evidence or it did not happen.
