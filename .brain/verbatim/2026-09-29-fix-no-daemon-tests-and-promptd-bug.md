You are an L1 agent. You own ONE goal end to end: make the daemon-requiring tests in `test:unit` behave HONESTLY on a runner with no daemon, without ever letting a nothing-answered run report as a pass, AND diagnose `test/prompt.test.ts` which is hermetic and failing for a real reason. Do not weaken a gate to get green.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (full suite) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. Two other agents are working in this tree concurrently.
7. If you add a test file, register it in `package.json`'s `test:unit` AND update `README.md`'s "N hermetic unit-test files" to the DERIVED number, or `test/doc-numbers-truth.test.ts` goes red. NOTE: another agent has already taken the count to 152 — re-derive, do not assume.

=== SITUATION ===

GitLab CI pipeline 561 (commit `0a3067f`): `build` success, `verify` FAILED in 4m53s with 23 failing tests and NO suite totals. The prior 26-minute hang is FIXED — do not reintroduce it.

**ALREADY ESTABLISHED BY A PRIOR AGENT (do not redo):** `test/prod-e2e-deploy-proof.test.ts` and `test/kimi-native-tool-readback.test.ts` are PURE/hermetic — 23/23 green, no daemon needed, not in the failing list. **LEAVE BOTH ALONE.**

A PRIOR ATTEMPT AT THIS EXACT TASK produced a partial result and left a stray `?? .probe/` directory in the repo root. Investigate what that is, delete it if it is scratch, and report what it was.

=== YOUR TASK, IN TWO PARTS ===

**PART A — the no-daemon cluster.** These 9 of the 23 failures are ONE root cause: the CI runner has no daemon at `http://127.0.0.1:9797`, and these tests treat that as a FAILURE rather than "nothing to measure":
```
✖ live chat surface: the service is reachable and answers JSON (never an HTML error page)
✖ live chat surface: /v1/models advertises a non-empty model list
✖ live chat surface: the advertised count equals the registry's chat.model count
✖ live chat surface: every advertised id is ACCEPTED by /v1/chat/completions (no 404 unknown_model)
✖ live chat surface: every advertised id answers JSON with a named outcome, never a bare 500 or an HTML page
✖ live chat surface: an UNKNOWN id is refused with the named unknown_model code
✖ promptd exposes the engine as localhost JSON so /var/www apps can use it unchanged
✖ promptd bearer gate: token set => 401 without/with wrong token, 200 with it
✖ promptd without a token answers localhost requests unauthed
```
The first six are in `test/prod-live-chat-surface.test.ts`.

**A SIBLING FILE IS ALREADY FIXED AND IS YOUR TEMPLATE.** Read `test/prod-live-chat-surface-probe.test.ts`: it derives a bounded `SWEEP_BUDGET_MS` (id count × per-id budget, clamped by a hard cap), never hands a PENDING memoized promise to the next test, and when no daemon is reachable it registers live tests as **SKIPPED with a NAMED reason**, with an anti-vacuity test that FAILS if a skip is ever unexplained. Measured: dead port 0.9s, black-hole port 20.9s, versus a 26-minute hang before.

**PART B — `test/prompt.test.ts` IS HERMETIC AND ITS 3 FAILURES ARE A REAL BUG.** The three `promptd …` failures above are in `test/prompt.test.ts`, which does NOT need the external daemon — it starts its own. So its failures are NOT a skip candidate. Diagnose them properly: run `timeout -k 5 200 npx tsx --test test/prompt.test.ts`, get the ACTUAL assertion messages and stacks, and find the real cause. A prior agent reported `openai-surface.test.ts:35` failing on `ContentPartUnsupported: image_url` and believed it pre-existing; check whether `prompt.test.ts` shares that root cause. **If it is a real bug, FIX IT. Do not skip it, do not gate it off.** A prior agent also observed `pool.sharedBrowser is not a function` in a CI trace — check whether that is your bug.

**THE LINE YOU MUST NOT CROSS:**
- A test that CAN run must still FAIL when the property is broken. If a daemon IS reachable and a model cannot answer, that must be RED. Do not convert a real failure into a skip.
- A run that collected NOTHING must never report a clean PASS. Absence of a daemon is a SKIP with a named reason, never a pass.
- Do NOT remove these files from `test:unit`, do not stub them, and do not convert a live probe into a hermetic test that FABRICATES a response — `test/no-fabricated-traffic.test.ts` exists to forbid exactly that, and a "live" gate that fabricates is worse than a red one.
- Decide PER TEST whether it needs an external daemon, and say which and why. A blanket skip-everything is the wrong answer, and Part B is a case where it would be actively harmful.
- Skipped tests must be VISIBLE in the report (node prints `skipped`) with the reason printed, so a skip can never be mistaken for coverage.

VERIFY (bounded, per-file — do NOT run the full `test:unit`, CI owns it):
- Each file you change, run THREE ways and report all three:
  1. no daemon: `timeout -k 5 200 env UI2API_PROMPTD_BASE=http://127.0.0.1:9 npx tsx --test <file>` → expect fast, named skips, 0 fail
  2. **against the LIVE daemon on this box** (it IS running on 127.0.0.1:9797): `timeout -k 5 200 npx tsx --test <file>` → proves the gate is still ARMED where a daemon exists. It will likely FAIL right now because the production pool is wedged 4/4 on copilot for hours. **That failure is EXPECTED and CORRECT** — the gate doing its job against a genuinely broken service. Report it as such; do NOT "fix" it by skipping.
  3. black-hole port (a listener that accepts and never replies — start one with a short `node -e` net server on a free port): report the WALL TIME. **More than ~90s means the hang is back.**
- `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck` → 0
- `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts test/gate-wiring.test.ts` → 0

BOUNDS:
- ONLY modify: `test/prod-live-chat-surface.test.ts`, `test/prompt.test.ts`, `package.json` (registration only), `README.md` (count only), any NEW test file for gating logic, and the stray `.probe/` directory (delete it — it is not a source file). Also `src/prompt/http.ts` or `src/prompt/openai.ts` ONLY if Part B's real bug is there, and then minimally.
- Do NOT touch `test/prod-e2e-deploy-proof.test.ts`, `test/kimi-native-tool-readback.test.ts`, `test/prod-live-chat-surface-probe.test.ts`, `test/prod-restart-policy.test.ts` (another agent owns it right now), `src/prompt/pool.ts`, `src/runtime/**`, `scripts/**`, `.brain/**`, `AGENTS.md`, `docs/**`, or any other `test/**` file.

REPORT BACK (terse, this exact shape):
- WHAT `.probe/` WAS, and what you did with it
- PART B FIRST, because it is the real bug: the actual assertion messages and stacks from `test/prompt.test.ts`, the root cause, whether it shares a root cause with `openai-surface.test.ts:35`, and the fix (or why you could not fix it)
- PER TEST in Part A: needs-an-external-daemon YES/NO, your decision, and the evidence
- THE CHANGES: file + one line each, with the exact skip reason string each now emits
- THE ANTI-VACUITY PROOF: how a nothing-collected run is prevented from passing, and how you proved a REACHABLE-but-broken daemon still goes RED
- TIMINGS: the black-hole-port wall time per file (the hang regression guard)
- RESULTS: each file, each of the three daemon states, with counts
- tsc / typecheck / doc-numbers-truth / gate-wiring results
- ANY REAL BUG you found and did NOT fix (file:line + exact change needed)
- HONESTY NOTE: what you could not verify
Do not claim anything you did not run. A skip that hides a real failure is worse than the red you are replacing.
