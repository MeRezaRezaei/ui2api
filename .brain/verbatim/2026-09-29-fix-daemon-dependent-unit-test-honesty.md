You are an L1 agent. You own ONE goal end to end: make the daemon-requiring tests in `test:unit` behave HONESTLY on a runner that has no daemon — without ever letting a nothing-answered run report as a pass. You do not weaken a gate to get green.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (full suite) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. Other agents are working in this tree concurrently.
7. If you add a test file, register it in `package.json`'s `test:unit` AND update `README.md`'s "N hermetic unit-test files" claim to the DERIVED number, or `test/doc-numbers-truth.test.ts` goes red. Read that gate first.

=== THE MEASURED SITUATION ===

GitLab CI pipeline 561 (commit `0a3067f`) — `build` success, `verify` FAILED at 4m53s with **23 failing tests**, and **NO suite totals printed** (the reporter never got to its footer). The previous pipeline hung for 26 minutes; that hang is FIXED and you must not reintroduce it.

**The dominant cluster — 9 of the 23 failures — is ONE root cause: the CI runner has no daemon at `http://127.0.0.1:9797`, and these tests treat that as a FAILURE rather than as "nothing to measure":**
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
with messages like `no live service at http://127.0.0.1:9797 — the gate must fail, never pass vacuously`.

=== YOUR TASK ===

A SIBLING FILE WAS ALREADY FIXED THIS SESSION AND IS YOUR TEMPLATE. Read `test/prod-live-chat-surface-probe.test.ts` — it now: derives a bounded `SWEEP_BUDGET_MS` from the id count × per-id budget clamped by a hard cap; never hands a PENDING memoized promise to the next test; and when no daemon is reachable it registers the live tests as **SKIPPED with a NAMED reason** ("SKIPPED, NOT PASSED — the live chat surface was NOT measured. No reachable ui2api daemon at <url>: <observed failure>…"), with an anti-vacuity test that FAILS if a skip is ever unexplained. Measured: dead port 0.9s, black-hole port 20.9s — versus a 26-minute hang before.

Apply the SAME discipline to the files that are still hard-failing:
- `test/prod-live-chat-surface.test.ts` (the 6 failures above)
- `test/prompt.test.ts` (the 3 `promptd …` failures above)
- `test/prod-e2e-deploy-proof.test.ts` (in `test:unit`; check whether it also needs a daemon and whether it is among the failures — if it is not in the failing list, say so and leave it alone)
- `test/kimi-native-tool-readback.test.ts` (also in `test:unit`; same question)

**THE LINE YOU MUST NOT CROSS — this is the whole task, stated precisely:**
- A test that CAN run must still FAIL when the property is broken. If a daemon IS reachable and a model cannot answer, that must be RED. Do not convert a real failure into a skip.
- A run that collected NOTHING must never report a clean PASS. Absence of a daemon is a SKIP with a named reason, never a pass.
- **Do NOT make the daemon requirement disappear.** Do not remove these files from `test:unit`, do not stub them out, and do not convert a live probe into a hermetic test that fabricates a response — this repo has a dedicated gate (`test/no-fabricated-traffic.test.ts`) whose entire purpose is to forbid fabricated answers, and a "live" gate that fabricates is worse than a red one.
- Each file's tests must be VISIBLE in the report when skipped (node reports `skipped`, and the name plus the reason must be printed), so a skip can never be mistaken for coverage.

For `test/prompt.test.ts` specifically, read it first: its 3 tests may be genuinely hermetic (spinning up their own promptd on an ephemeral port) rather than assuming the daemon on 9797. If they are hermetic and still fail, that is a REAL BUG, not a skip candidate — diagnose and report it, do not skip it. This distinction is the crux: **decide per test whether it needs an external daemon, and say which you decided and why.** A blanket skip-everything-in-these-files is the wrong answer.

VERIFY (bounded, per-file — do NOT run the full `test:unit`, CI owns it):
- For each file you changed, run it BOTH ways and report both:
  - with no daemon reachable: `timeout -k 5 200 env UI2API_PROMPTD_BASE=http://127.0.0.1:9 npx tsx --test <file>` → expect fast, named skips, 0 fail
  - against the LIVE daemon on this box (it IS running on 127.0.0.1:9797): `timeout -k 5 200 npx tsx --test <file>` → this proves the gate is still ARMED where a daemon exists, and it will likely FAIL right now because the production pool is wedged (4/4 busy on copilot for hours). **That failure is EXPECTED and CORRECT** — it is the gate doing its job against a genuinely broken service. Report it as such; do NOT "fix" it by skipping.
  - and a BLACK-HOLE port test for the files that do network I/O, proving no hang: `timeout -k 5 200 env UI2API_PROMPTD_BASE=http://127.0.0.1:<blackhole> npx tsx --test <file>` — start a listener that accepts and never replies. Report the wall time. **A file that takes more than ~90s here has reintroduced the hang.**
- `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck` → 0
- `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts test/gate-wiring.test.ts` → 0 (these pin the test-file wiring; read them before touching `package.json`)

BOUNDS:
- ONLY modify: `test/prod-live-chat-surface.test.ts`, `test/prompt.test.ts`, `test/prod-e2e-deploy-proof.test.ts`, `test/kimi-native-tool-readback.test.ts` (only those you prove need it), `package.json` (registration only), `README.md` (the count claim only), and any NEW test file you create for the gating logic.
- Do NOT touch `src/**`, `scripts/**`, `.brain/**`, `AGENTS.md`, `docs/**`, or any other `test/**` file. If you find a real bug elsewhere, report file:line + the exact change.
- Do NOT deploy, restart the daemon, or kill the wedged production workers — the service is mid-recovery and a state change is the orchestrator's call.

REPORT BACK (terse, this exact shape):
- PER TEST: needs-an-external-daemon YES/NO, your decision (run / named-skip), and the evidence — especially the prompt.test.ts determination, which may be a real bug
- THE CHANGES: file + one line each, and for each file the exact skip reason string it now emits
- THE ANTI-VACUITY PROOF: how a nothing-collected run is prevented from passing, and how you proved a REACHABLE-but-broken daemon still goes RED
- TIMINGS: the black-hole-port wall time for each file you touched (this is the hang regression guard)
- RESULTS: each file, both daemon states, with counts
- tsc / typecheck / doc-numbers-truth / gate-wiring results
- ANY REAL BUG you found and did NOT fix (file:line + exact change needed)
- HONESTY NOTE: what you could not verify
Do not claim anything you did not run. A skip that hides a real failure is worse than the red you are replacing.
