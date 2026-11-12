You are an L1 agent owning ONE slice of GOAL 156 in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx).

CHILD LEVEL: L1. You own exactly the slice below end to end. You MUST NOT expand into a neighbouring slice, MUST NOT re-plan or re-decide GOAL 156, and MUST NOT touch any file outside the ones named in YOUR SLICE (other L1 agents own those concurrently; a write collision destroys their work). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — obey it, it is not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite, build) belongs in GitLab CI via `glab`, never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry loop.
4. Never ask a question whose answer is in the code, docs, or environment. Find it and print it.
5. Every agent knows its level. You are L1; your children are L2.
6. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.

=== YOUR SLICE: CAUSE D — THE GATE THAT WAS GREEN WHILE NOTHING ANSWERED ===

THE FINDING (this is the reason a total service outage went unnoticed for an entire session):

`test/prod-live-chat-surface-probe.test.ts` is the browser-backed live probe. Its own header comment states what it does and does NOT assert:
- ASSERTED: every advertised id is ACCEPTED (never 404 `unknown_model`); every response is parseable JSON with a non-HTML content-type.
- NOT ASSERTED: that any site ANSWERS. The comment says a NAMED failure — `pool_queue_timeout`, `pool_saturated`, `ui2api_driver_error`, a `refusal` string, a restriction/login-gated reason — "is a legitimate, honest outcome and is accepted".

Read the file's own code (around lines 30-32 is where the acceptance branch lives) and MEASURE the consequence: a probe in which EVERY id returns `pool_queue_timeout` — that is, in which NOTHING answered at all — currently reports PASS. That is a check that measures a COLUMN when the property is BEHAVIOUR, and it is exactly the class of defect that let a 22-of-22 outage run green.

THE MEASURED OUTCOME THAT PROVES IT (real data, from `scripts/audit/model-answers-audit.md` in this repo, read it): a 22-model live sweep returned 1 real answer (gemini, HTTP 200, 28940 ms, clean pool), 2 named sign-out refusals (kimi, copilot-m365), and 11 no-response aborts INCLUDING the known-good control `duckduckgo`, which had answered minutes earlier. So the system had converted "some models are broken" into "all models are broken" with no gate going red.

YOUR TASK:
1. Change the probe so a run in which ZERO advertised ids return a real answer FAILS, with a message that names the class (e.g. "0 of N advertised ids answered — the surface is advertised-but-dead") rather than passing quietly. Count a "real answer" precisely and conservatively: a 200 with a non-empty assistant message read off the page. A NAMED per-model refusal (`pool_queue_timeout`, `pool_saturated`, `ui2api_driver_error`, a `refusal`, a restriction/login-gated reason, a 5xx with a named reason) REMAINS an acceptable per-model outcome — the operator's rule is that honest per-model failure is legitimate; it is only "nothing at all worked" that must be red.
2. The probe must still be able to prove the gate discriminates: it must be possible to show the new assertion is RED when nothing answers and GREEN when at least one does. Since this is a LIVE probe against a running daemon (it hits `http://127.0.0.1:9797` by default, `UI2API_PROMPTD_BASE`), structure the classification/aggregation as a PURE exported function that takes the collected per-id outcomes and returns the verdict. That pure function is what you unit-test hermetically with synthetic outcomes — you do NOT need a live daemon to prove the gate works, and you MUST NOT make the whole gate depend on a live service being up.
3. Add a hermetic test file `test/prod-probe-verdict.test.ts` covering the pure verdict function:
   - all ids `pool_queue_timeout` → verdict FAIL (this is the regression pin; it is RED against today's behaviour and GREEN after your change);
   - one id answers, the rest are named refusals → verdict PASS;
   - an empty id list → FAIL (anti-vacuity: a probe that measured nothing must never pass);
   - a mixture where a non-empty but obviously-wrong body (empty content, HTML body, bare 500) is present → treated as NOT an answer.
   Read `test/prod-live-chat-surface.test.ts` and `test/no-fabricated-traffic.test.ts` first and follow the repo's existing idioms and anti-vacuity conventions.
4. MUTATION proof: temporarily restore the old "any named failure is accepted" behaviour (or comment out the zero-answers assertion), confirm the new test goes RED, restore, confirm GREEN. Report both.

BOUNDS AND CONSTRAINTS:
- ONLY touch: `test/prod-live-chat-surface-probe.test.ts` and the new `test/prod-probe-verdict.test.ts`.
- Do NOT touch `src/prompt/pool.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/http.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `AGENTS.md`, `package.json`, or anything under `scripts/` or `capabilities/`. Other agents own those right now. If you believe a source change is required, DO NOT make it — report file:line + exact change and the orchestrator routes it.
- Do NOT run the full `npm run test:unit` or `npm test`. Run only your new hermetic test (it must NOT need a live daemon): `timeout -k 5 120 npx tsx --test test/prod-probe-verdict.test.ts` (check how the repo invokes single files — read package.json scripts and an existing test's imports). Also run `timeout -k 5 180 npx tsc --noEmit` and report.
- IMPORTANT: the live probe file itself may be unrunnable here (no daemon / browser). That is fine and expected — say so honestly. You must still typecheck it and reason about its correctness. Do NOT fabricate a live run.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (this exact shape, terse):
- FILES CHANGED (path + one line each)
- THE EXACT RULE you implemented for "counts as a real answer" and for "the run fails"
- RED PROOF: command + outcome showing the all-timeouts case failing under the NEW verdict function's test (state clearly that RED means the assertion on today's code shape, or explain precisely how you demonstrated the old code passed a nothing-answered run)
- GREEN PROOF: command + outcome after the change
- MUTATION PROOF: command + outcome with the assertion removed
- tsc --noEmit result
- HONESTY NOTE: what you could not verify (especially: whether the live probe itself still works — you are not expected to have proven that)
Do not claim anything you did not run.
