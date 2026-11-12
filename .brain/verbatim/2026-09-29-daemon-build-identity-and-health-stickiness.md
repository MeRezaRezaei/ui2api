You are an L1 agent owning ONE slice of GOAL 157 in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx).

CHILD LEVEL: L1. You own exactly the slice below end to end. You MUST NOT expand into a neighbouring slice, MUST NOT re-plan or re-decide GOAL 157, and MUST NOT touch files outside the ones named in YOUR SLICE (other L1 agents are working concurrently; a write collision destroys their work). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite, build) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry loop.
4. Never ask a question whose answer is in code, docs, or the environment — find it and print it.
5. Every agent knows its level; your children are L2 and do exactly the narrow thing you ask.
6. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.

=== THE SITUATION ===

The project has a class of defect that is now measured and named: **every gate measures the REPO, while the property the operator needs is the RUNNING SERVICE.** Concretely, right now:
- The repo is green, GOAL 156 is shipped and committed (`4ef0dfd`).
- The DEPLOYED daemon at `/opt/ui2api` started at 14:51; the fix is from 19:26. The deployed binary predates the fix by 4h35m.
- `grep -c perSiteMax /opt/ui2api/dist/prompt/pool.js` = 0, while `src/prompt/pool.ts` contains it.
- The running service is 4/4 wedged on copilot at `busyMs ≈ 17,157,044` (4.77 hours), and `GET /health` answers **200 `ok:true`** while every model is unreachable.
- The deployed binary does not record its OWN commit anywhere, so nothing can tell a consumer which build is answering.

=== YOUR SLICE: MAKE THE DAEMON REPORT ITS OWN BUILD IDENTITY, AND MAKE /health STOP SAYING ok:true WHEN EVERY WORKER IS STUCK ===

TWO DELIVERABLES.

(1) BUILD STAMP. The daemon must report which build it IS, not which build the repo has.
- Find the seam: look at `src/prompt/http.ts` (`/status` around line 1009-1030, `/health` around 1049) and `src/cli.ts` `cmdPromptd`. Work out where the running process can learn its own build identity.
- IMPORTANT: it must be robust in BOTH dev (running from a git checkout via tsx) and deployed (running from `/opt/ui2api/dist`) — and it must NEVER fabricate. If the identity cannot be determined, report that honestly (an explicit `unknown` with the reason), because a wrong build stamp is worse than an absent one: it is exactly the "plausible thing that is false" this project exists to prevent. Consider: a build-time constant injected by the build (`src/runtime/build-info.ts` generated at build time, or a constant read from `package.json` + a git-derived value), with an explicit fallback chain — read the code and decide what is honest and simple. If you add a build step that writes a file, the file must be gitignored or generated deterministically, and `npm run build` must still work.
- `GET /status` must carry it, and so must `GET /health`.
- Do NOT add a new env knob unless you also add its `AGENTS.md` row (the `UI2API_*` table is machine-pinned by `test/ci-contract-knob-cites.test.ts` — a read with no row fails, and a row with no read also fails). A DERIVED value needs no row and is the safer route.

(2) `/health` HONESTY. `/health` currently answers `ok:true` while the service cannot answer anything.
- The CORRECT condition is STUCKNESS, not busyness. A pool at 100% busy is a NORMAL state under load and must NOT make `/health` flap — if it did, every busy moment would look like an outage and the signal would be worthless.
- A worker is STUCK when it is busy AND its `busyMs` exceeds the watchdog bound. That bound already exists: `src/prompt/pool.ts` now derives `busyWatchdogMs` (75% of the request deadline) and exposes it on `PoolStatus` — USE THAT EXISTING VALUE, do not invent a second one. A pool is degraded when EVERY worker is stuck (or when there are zero usable workers); a pool with some healthy workers is NOT degraded.
- `/health` must then report degraded honestly — decide the exact shape (keep `ok` for backwards compatibility but make it false, and add a named reason + the stuck-worker detail; the repo's convention is a NAMED refusal with the reason, never a silent empty). Read how `src/prompt/posture.ts` and the existing `liveness` block do it and MATCH that style.
- **A pin is required and it must prove it discriminates**: hermetic, no browser, no daemon. Cover (a) every worker stuck past the bound ⇒ degraded; (b) some workers stuck, some not ⇒ NOT degraded; (c) a pool merely at 100% busy with fresh `busyMs` ⇒ NOT degraded (this is the anti-flap case and it is the most important one); (d) zero workers ⇒ report the honest empty, do not invent a verdict. Plus a MUTATION proof: remove the stuck-check, confirm RED, restore, confirm GREEN.

VERIFICATION:
- `timeout -k 5 200 npx tsc --noEmit` → 0
- `timeout -k 5 240 npm run typecheck` → 0
- `timeout -k 5 240 npm run build` → 0 (this is the one place a build is yours to run: you changed build behaviour, and it is a seconds-long command, not a CI-length run)
- Your new test file, bounded.
- Any EXISTING health/status/posture test you may have broken — find them (`timeout -k 5 20 grep -l "health\|/status" test/*.test.ts`) and run the relevant ones. NOTE `test/status-honesty.test.ts` needs ~520s on its own — run it separately under a 560s bound and treat its exit 124 as its normal cost, capturing the counts before the kill.
- **Establish a BASELINE before you edit** for any test you might break, so you can state pre-existing vs introduced honestly.

BOUNDS:
- ONLY touch: `src/prompt/http.ts`, `src/prompt/pool.ts` (only if the watchdog bound is not already exposed — check first), whatever new build-info file you create, `package.json` (only if a build step is genuinely required), and your new test file. If you need `.gitignore` for a generated file, that is allowed too.
- Do NOT touch `AGENTS.md`, `README.md`, `docs/**`, `capabilities/**`, `.brain/**`, `scripts/**`, or any other `test/**` file. Report cross-slice needs with file:line instead.
- Do NOT restart the daemon, do NOT deploy, do NOT kill the wedged workers — a deploy is a deliberate state change owned by the orchestrator, not evidence-gathering.
- Do NOT run the full `npm run test:unit` or `npm test` — CI owns that.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (terse, this exact shape):
- THE BUILD STAMP DESIGN: where the identity comes from, the fallback chain, and precisely how it behaves in dev vs deployed vs unknown. Be explicit that it NEVER fabricates.
- THE `/health` STUCKNESS RULE: the exact predicate, and the anti-flap case you proved
- FILES CHANGED (path + one line each)
- BASELINE + AFTER test results for every test file you ran, with an explicit statement of which failures are pre-existing vs introduced
- MUTATION PROOF output
- tsc / typecheck / build results
- ANYTHING YOU COULD NOT VERIFY — especially: you cannot prove the stamp is correct on a DEPLOYED binary without deploying, so say what you proved and what remains unproven
- HONESTY NOTE
Do not claim anything you did not run.
