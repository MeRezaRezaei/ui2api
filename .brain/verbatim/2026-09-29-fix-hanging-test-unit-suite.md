You are an L1 agent. You own ONE goal end to end: find and fix the test file that HANGS the full `test:unit` suite, and prove the suite completes. You do not skip a hanging test — you find out why it hangs.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (the FULL suite) belongs in CI — **BUT you are the exception here, because your whole job is to reproduce and fix a suite-level hang, which cannot be done from a runner you do not control.** You may run the full suite locally, BEHIND A REAL TIMEOUT (`timeout -k 5 600 npm run test:unit` style), and you must report exit 124 as a HANG, never as a pass. Everything else stays per-file and bounded.
3. EVERY command carries a real timeout. Exit 124 is a NAMED failure you report, never a silent retry.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`.

=== THE MEASURED SITUATION ===

GitLab CI pipeline 573, job `verify` (id **1610**), on commit `3a2adb9`:
- `build` succeeded in 186s.
- `verify` emitted 2516 log lines and its LAST line is timestamped **21:07:59Z** — the same instant it stops. Since then it has produced **ZERO output for ~10 minutes** while the box load average FELL from 38 to 27. **Load is not the explanation; this is a genuine hang.**
- The hang point is immediately after `GOAL 99: assertChannelUrl rebuilds from validated components` (in `test/ssrf-origin-pinning.test.ts`), which is the SAME place pipeline 551 hung before. With `--test-concurrency=4` the log order is not file order, so **you cannot infer the hung file from the log position.**
- `test/codefor-prose-table.test.ts` is NOT the culprit: all 8 of its tests printed as ✔ at 21:07:09.
- Only 25 files printed anything at all. The other ~126 printed nothing — the hung file is one of those, OR it printed nothing because it hung before its first assertion.
- The commit that introduced the current tree is `3a2adb9`, whose only change was to `test/codefor-prose-table.test.ts` (adding one test that starts a daemon via `withDaemon`, and hardening `put()`). It runs in 28s locally with 8/8. The prior pipeline 569, one commit earlier, ran the SAME suite to completion in 151s with 1844 tests / 1 fail / no hang. **So something in `3a2adb9` plausibly reintroduced a hang — but VERIFY that rather than assuming it, because the box was also much more loaded during 569's window and 551 hung on a run that had no codefor change at all.**

=== YOUR TASK ===

1. **REPRODUCE LOCALLY, BOUNDED.** Run the full suite with a real timeout: `timeout -k 5 600 npm run test:unit 2>&1 | tail -40`. Report the exit code and whether it completed. **Note: the box has 5+ sibling projects' processes running (load 27–38); that is the operator's other work and you must NOT kill it.** If the local box is too loaded to reproduce reliably, say so honestly and fall back to a bisection over the file list instead — a load-limited box is a real result, not a failure to report around.
2. **IDENTIFY THE HUNG FILE.** Bisection: split the `test:unit` file list from `package.json` into halves and run each half with a bounded timeout; the half that hangs contains the culprit; recurse. Each run gets its own real timeout. **Isolate, do not guess.** Once you have one candidate file, run it ALONE under a bounded timeout and confirm it hangs, then instrument to find WHAT inside it hangs (an unresolved promise, a listening server, a timer, a child process, an unclosed handle). `process._getActiveHandles()` / `process._getActiveRequests()` in a scratch script, or a `why-is-node-running`-style inspection, is the right tool — read what is available on the box rather than installing anything.
3. **DETERMINE THE CAUSE with evidence.** State precisely: which file, which construct, and why it never settles. If it is a handle that keeps the event loop alive, say so; if it is a promise that never settles, say so. **Distinguish "the test body finished but the process will not exit" from "the test body itself never returns" — they have different fixes and only one of them is a test bug.**
4. **FIX IT, and fix the RIGHT THING.** Two legitimate outcomes, and you must say which you achieved:
   - The test leaks a handle it owns → close it (a server, a timer, a pool, a child process). This is the correct fix.
   - The test is genuinely correct and something ELSE keeps the loop alive → fix that other thing.
   **You may NOT fix it by deleting the test, by removing it from `test:unit`, by wrapping it in a skip, or by adding a blanket force-exit.** A suite that force-exits is a suite that silently stops running files, which is the exact failure this project exists to prevent. If the honest conclusion is that a test must be removed from the unit suite, that is an OPERATOR DECISION to escalate, not one to make.
5. **PROVE IT.** After the fix: the full `test:unit` must COMPLETE under a bounded timeout, and you must quote the real footer (`# tests`, `# pass`, `# fail`, `# suites`, `# skipped`) from a run that finished on its own. Then re-run the previously-hanging file alone and quote its counts. **A run that had to be killed is not a green suite, and saying so is the single most important part of your report.**
6. While you are there, check the ONE other thing this session found and left open, because it is the same class of defect: `test/served-routes-truth.test.ts`'s shared `servedRoutes` extractor is measurably **blind to 3 real route shapes** — `req.url?.startsWith(...)` (the optional chain defeats its regex) and `path === "/v1/models"` in `openai.ts` (it only matches `url`/`pathname`). It reads **12 routes where the daemon serves 15**, and its own gate stays green, so nobody notices. Fix it (add `(?:\?\.)?` before `\.startsWith` and include `path` in the identifier alternation) and prove the count moves to 15 with a mutation. **This is optional to the hang fix — do the hang first and completely.** If you do not reach it, say so.

BOUNDS:
- You may modify the specific `test/**` file(s) you prove are the cause, and `test/served-routes-truth.test.ts` for the blind-extractor fix. You may modify `src/**` ONLY if the hang is a real product bug.
- Do NOT touch `test/codefor-prose-table.test.ts` (it is exonerated and out of scope), `test/prompt.test.ts`, `test/prod-live-chat-surface*.test.ts`, `.brain/**`, `AGENTS.md`, `docs/**`, `package.json` (unless a registration is genuinely required — and if so, say why), or `scripts/**`.
- Do NOT deploy, restart the daemon, or touch the wedged production workers.
- Do NOT kill the sibling projects' processes to free load.

REPORT (terse, this exact shape):
- REPRODUCTION: the command, the exit code, and whether the suite completed on its own. Exit 124 = HANG, stated as such.
- THE HUNG FILE: named, with the evidence that isolated it (the bisection steps, briefly)
- THE CAUSE: the exact construct, why it never settles, and whether the test body finished-but-process-won't-exit vs the body never returned
- THE FIX: what you changed and why that is the right layer
- PROOF: the full-suite run that COMPLETED, with `# tests` / `# pass` / `# fail` / `# suites` / `# skipped` quoted from a run that finished on its own; plus the previously-hanging file alone, with counts
- WHAT YOU DID NOT DO and why (including the served-routes blind extractor, if you did not reach it)
- HONESTY NOTE: what you could not verify — especially whether the local box's load affected the reproduction
Do not claim anything you did not run. A suite you had to kill is not a passing suite.
