You are an L2 agent. You do EXACTLY the narrow task below. You must NOT re-plan, must NOT widen scope, must NOT touch any file outside the allow-list. You MAY NOT spawn subagents.

REPO: /home/me/Documents/projects/ui2api  (TypeScript, node:test, ESM via tsx)

=== THE TASK ===

Make the daemon-requiring tests in `test/prod-live-chat-surface.test.ts` behave HONESTLY on a CI runner that has NO daemon at http://127.0.0.1:9797 — WITHOUT ever letting a run that collected NOTHING report as a PASS, and WITHOUT weakening any gate.

The CI runner has no daemon. 6 tests in `test/prod-live-chat-surface.test.ts` currently treat "no daemon reachable" as a hard FAILURE. They must instead become SKIPPED WITH A NAMED REASON, while remaining fully ARMED when a daemon IS reachable.

The failing test names:
```
live chat surface: the service is reachable and answers JSON (never an HTML error page)
live chat surface: /v1/models advertises a non-empty model list
live chat surface: the advertised count equals the registry's chat.model count
live chat surface: every advertised id is ACCEPTED by /v1/chat/completions (no 404 unknown_model)
live chat surface: every advertised id answers JSON with a named outcome, never a bare 500 or an HTML page
live chat surface: an UNKNOWN id is refused with the named unknown_model code
```

=== YOUR TEMPLATE — READ IT FIRST ===

`test/prod-live-chat-surface-probe.test.ts` is ALREADY FIXED and is the pattern to copy. Study it closely. It:
- derives a bounded `SWEEP_BUDGET_MS` (id count x per-id budget, clamped by a hard cap)
- never hands a PENDING memoized promise to the next test (this was the 26-minute hang)
- when no daemon is reachable, registers live tests as SKIPPED with a NAMED reason
- has an ANTI-VACUITY test that FAILS if a skip is ever unexplained

Measured on the template: dead port 0.9s, black-hole port 20.9s (vs a 26-minute hang before it was fixed).

DO NOT modify that template file. DO NOT modify `test/prod-e2e-deploy-proof.test.ts` or `test/kimi-native-tool-readback.test.ts` (both pure/hermetic, already green, owned by others).

=== HARD RULES (breaking these is worse than leaving red) ===

1. A test that CAN run must still FAIL when the property is broken. If a daemon IS reachable and a model cannot answer, that must be RED. NEVER convert a real failure into a skip. A skip is allowed ONLY for the "could not collect anything / nothing to measure" condition.
2. A run that collected NOTHING must NEVER report a clean PASS. Absence of a daemon = SKIP with a named reason, never a pass. node prints `skipped`; you must ALSO print the reason to stdout/stderr so it is visible.
3. Do NOT fabricate a response. `test/no-fabricated-traffic.test.ts` exists to forbid exactly this. A "live" gate that fabricates is worse than a red one.
4. Do NOT remove the file from `test:unit`. Do NOT stub the tests into no-ops.
5. Decide PER TEST whether it needs an external daemon, and say which and why. Reason about each of the 6 — they may differ (e.g. "is the service reachable at all" is a pure reachability probe; "every advertised id answers" needs live inference). Most likely all 6 genuinely need the daemon, but JUSTIFY each one individually rather than assuming.
6. Skip reason strings must be NAMED and specific — e.g. `no promptd reachable at <url> after <n>ms (ECONNREFUSED)` — not "skipped", not "flaky", not an empty string.
7. The anti-vacuity guard must FAIL LOUD if a test is skipped without a recorded reason.

=== ALLOW-LIST — you may ONLY modify these ===
- `test/prod-live-chat-surface.test.ts`
- you MAY create ONE new test file for gating logic if a separate home for it is clearly better, and if so you must register it in package.json's `test:unit` script AND update README.md's "N hermetic unit-test files" to the RE-DERIVED number (another agent took it to 152 — RE-DERIVE by counting the actual files listed in test:unit, do not assume 152).

You may READ anything. You may NOT modify anything else. In particular you may NOT touch:
`src/**`, `scripts/**`, `docs/**`, `.brain/**`, `AGENTS.md`, `package.json` (except test:unit registration), `README.md` (except the file count), or ANY other `test/**` file.
CONCURRENTLY MODIFIED BY OTHER AGENTS — do not touch, do not even edit-and-revert: `src/prompt/http.ts`, `test/openai-surface.test.ts`, `test/prompt.test.ts`, `test/prod-restart-policy.test.ts`, `test/daemon-posture.test.ts`, `test/restricted-verdict-reaches-consumer.test.ts`, `test/consumer-abstraction-gate.test.ts`, `README.md`, `package.json`.

=== GIT RULE ===
NEVER run `git commit`, `git add`, `git push`, `git stash`, `git checkout`, or any broad git operation. Other agents share this worktree.

=== EVERY COMMAND CARRIES A REAL TIMEOUT ===
`timeout -k 5 <secs> <cmd>`, sized to that command's real expected duration. Exit 124 is a NAMED FAILURE you must report — never silently retried in a loop. Never run the full `test:unit` suite (CI owns it); per-file bounded runs only.

=== VERIFICATION — run all of these and report the real numbers ===

For `test/prod-live-chat-surface.test.ts` (and any new file you add), THREE daemon states:

1. NO DAEMON:
   `timeout -k 5 200 env UI2API_PROMPTD_BASE=http://127.0.0.1:9 npx tsx --test <file>`
   Expect: fast, named skips, 0 fail. Report counts + wall time.

2. AGAINST THE LIVE DAEMON ON THIS BOX. A real promptd IS running on 127.0.0.1:9797 (production). Run:
   `timeout -k 5 200 npx tsx --test <file>`
   This proves the gate is STILL ARMED where a daemon exists. It will very likely FAIL right now, because the production pool is wedged 4/4 on copilot for hours. THAT FAILURE IS EXPECTED AND CORRECT — it is the gate doing its job against a genuinely broken service. Report it as such. DO NOT "fix" it by skipping, and DO NOT try to fix the wedged pool.

3. BLACK-HOLE PORT (accepts the TCP connection, never replies). Start one on a free port with a short `node -e` net server, e.g.:
   `node -e 'require("net").createServer(()=>{}).listen(45999,"127.0.0.1",()=>console.log("up"))' &`
   then run the test with `UI2API_PROMPTD_BASE=http://127.0.0.1:45999` under `timeout -k 5 200`, and report the WALL TIME using `time`. MORE THAN ~90s MEANS THE HANG IS BACK — keep cutting the budget until it is not.
   Kill your black-hole server when done.

Also run and report:
- `timeout -k 5 200 npx tsc --noEmit`
- `timeout -k 5 300 npx tsx --test test/doc-numbers-truth.test.ts test/gate-wiring.test.ts`
- if you touched package.json/README.md: `timeout -k 5 240 npm run typecheck`

=== REPORT BACK (terse, this exact shape) ===
- PER TEST: name, needs-an-external-daemon YES/NO, your decision, and the evidence
- THE CHANGES: file + one line each, with the EXACT skip reason string each now emits
- THE ANTI-VACUITY PROOF: in prose, how a nothing-collected run is prevented from passing, AND how you proved a REACHABLE-but-broken daemon still goes RED (quote the actual red output from state 2)
- TIMINGS: black-hole-port wall time per file
- RESULTS: each file x each of the 3 daemon states, with counts (pass/fail/skip)
- tsc / typecheck / doc-numbers-truth / gate-wiring results
- ANY REAL BUG you found and did NOT fix (file:line + exact change needed)
- HONESTY NOTE: what you could not verify

Do not claim anything you did not run. A skip that hides a real failure is worse than the red you are replacing.
