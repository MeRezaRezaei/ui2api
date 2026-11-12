You are an L1 agent owning ONE slice in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test). Fix STALE TESTS that assert against files that were refactored out from under them.

CHILD LEVEL: L1. You own exactly the slice below. You MUST NOT touch `src/**`, `scripts/**`, `AGENTS.md`, `package.json`, `docs/**`, or `.brain/**` (other agents own those right now). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — obey it, not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (full suite) belongs in GitLab CI via `glab`, never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in the code, docs, or environment. Find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.

=== THE SITUATION ===

A previous fold refactored `scripts/ops/provision-ui2api-user.sh`: the three systemd units it used to write as inline `cat > ... <<EOF` heredocs were REMOVED, and the script now DELEGATES to `scripts/ops/units/*.service` (the single source of truth) installed by `scripts/ops/install-services.sh`. The refactor is committed, its own gate is green, and the file no longer contains the heredocs.

Three test files still assert against the OLD shape and now fail. MEASURED failures (a prior agent ran these; re-run them yourself to confirm the baseline before you change anything):
- `test/ui2api-provisioning.test.ts` — 5/8, **3 FAIL**
- `test/chrome-daemon-reuse.test.ts` — 8/9, **1 FAIL**
- `test/prod-supervision-truth.test.ts` — 21/22, **1 FAIL**

THE SPECIFIC STALE ASSERTIONS (verify each yourself):
1. `test/ui2api-provisioning.test.ts:62` — `s.slice(s.indexOf('ui2api-chrome.service" <<EOF'))`. `indexOf` returns -1 now, so the slice silently returns the WHOLE FILE and every downstream assertion on that slice is vacuous or wrong. It should read `scripts/ops/units/ui2api-chrome.service`.
2. `test/ui2api-provisioning.test.ts:70` — same `<<EOF` slice, asserts `--remote-debugging-port=$DAEMON_PORT`. The unit now hardcodes the port. Read the actual unit file and assert against what it really says.
3. `test/ui2api-provisioning.test.ts:59` — asserts `systemctl daemon-reload` / `systemctl enable` appear in the provision script. Both moved to `scripts/ops/install-services.sh:33,36`.
4. `test/chrome-daemon-reuse.test.ts:86` — `assert.match(prov, /Environment=DISPLAY=:\$XVFB_DISPLAY/)` against the provision script. That line now lives at `scripts/ops/units/ui2api-chrome.service:14` as `Environment=DISPLAY=:99`. Retarget the file the assertion reads.
5. `test/prod-supervision-truth.test.ts` — fails on `ui2api-chrome.service` `Restart=on-failure` vs an expected `always`. THIS ONE IS A REAL DESIGN CONFLICT, not a stale path, and you must handle it honestly rather than picking whichever makes the test green:
   - the UNIT FILE's own comment argues `on-failure` is REQUIRED so that a deliberate `chrome stop` is not resurrected by systemd;
   - the TEST demands `always` for crash-loop self-healing.
   Both cannot hold. Your job: determine which one is actually correct for the system's intent, state your reasoning, and make the change on the side that is genuinely wrong. If you conclude the UNIT is wrong, you may NOT edit `scripts/ops/units/` (not your slice) — instead report it precisely as a cross-slice finding with the exact line and the exact change needed, and do not paper over it. If you conclude the TEST is wrong (e.g. it was pinning an aspiration rather than a contract), fix the test and say plainly in your report that you changed the gate's expectation and why that was the honest direction. **Editing a gate to match the code is only correct when the gate was pinning an aspiration; if the code is the defect, say so and escalate instead.** A false green is worse than a red here.

CRITICAL ANTI-VACUITY REQUIREMENT: assertion #1 above is a live example of the failure class this repo treats as its worst — `indexOf` returning -1 made a slice cover the whole file, so the assertion was not testing what it claimed. When you retarget these assertions, make each one FAIL LOUDLY if its target file is missing or the anchor is not found (assert the anchor/file exists BEFORE slicing), so a future refactor cannot silently turn them vacuous again. Follow the conventions in the repo's other gates for this (look at how `test/prod-bootstrap-single-source.test.ts` handles reading `scripts/ops/units/` — it is green, 7/7, and is the CORRECT newer gate; copy its idiom).

BOUNDS AND CONSTRAINTS:
- ONLY touch: `test/ui2api-provisioning.test.ts`, `test/chrome-daemon-reuse.test.ts`, `test/prod-supervision-truth.test.ts`.
- Read anything; write only those three.
- Do NOT run the full `npm run test:unit` or `npm test`. Run only these three files, e.g. `timeout -k 5 300 npx tsx --test test/ui2api-provisioning.test.ts test/chrome-daemon-reuse.test.ts test/prod-supervision-truth.test.ts` (check how the repo invokes single files — read package.json and an existing test's imports; node:test).
- Also run `timeout -k 5 180 npx tsc --noEmit` and `timeout -k 5 180 npm run typecheck` (the latter compiles the TEST tree via tsconfig.test.json — your files are in it) and report both.
- No git commit, no git push, no git add, no broad git checkout.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (this exact shape, terse):
- BASELINE: the exact command + the pass/fail counts BEFORE you changed anything (confirm the failures are real and not something else)
- FILES CHANGED (path + one line each)
- FOR EACH OF THE 5 ITEMS: what you changed and WHY that side (test vs unit) was the genuinely wrong one
- THE ANTI-VACUITY MEASURE you added, and the mutation-style proof that a missing anchor now fails loudly
- GREEN PROOF: exact command + final pass/fail counts for all three files
- tsc --noEmit AND npm run typecheck results
- ANY CROSS-SLICE ESCALATION (a change you believe belongs in `scripts/ops/units/` or elsewhere, with file:line + exact change)
- HONESTY NOTE: anything you could not verify
Do not claim anything you did not run.
