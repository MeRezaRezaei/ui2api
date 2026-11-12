You are an L1 agent. You own ONE goal end to end: make the suite's non-daemon failures green WITHOUT weakening a single gate, by fixing whichever side is genuinely wrong in each case. You do not decide that "green" means "delete the assertion".

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest — if the list splits into independent clusters, fan them out as siblings in ONE message and collect every one.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work (full suite) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. Another agent is concurrently working on the daemon-requiring test files; the tree is shared.
7. **THE CENTRAL RULE OF THIS TASK, and it is not negotiable:** a gate is only wrong when it pins an ASPIRATION or a SOURCE STRING THAT MOVED. It is right when it pins a BEHAVIOUR. For every failure below you must decide which side is wrong, with evidence, and SAY SO — including, loudly, when you changed a gate's expectation. Editing a gate to match the code without that determination is the failure mode this repo treats as its worst. **A green build bought by a weakened gate is worth less than the red.**

=== THE MEASURED SITUATION ===

GitLab CI pipeline 561 (commit `0a3067f`): `build` success, `verify` FAILED in 4m53s, **no suite totals printed**. Nine of the failures are the "no daemon on the CI runner" cluster and ANOTHER AGENT IS OWNING THAT — **do not touch** `test/prod-live-chat-surface.test.ts`, `test/prompt.test.ts`, `test/prod-e2e-deploy-proof.test.ts`, `test/kimi-native-tool-readback.test.ts`.

YOURS are the rest, quoted verbatim from the CI trace:

```
✖ GOAL 100: the daemon discloses its posture honestly
  ✖ served /health and /status actually carry the posture block
    AssertionError: /health must carry posture

✖ GOAL 102: the measuring instrument is itself trustworthy
  ✖ every subprocess/network call in test/ is bounded (timeout or a kill)
    AssertionError: these calls can hang forever:
      test/prod-restart-policy.test.ts sync-call#1 (needs timeout)

✖ GOAL 109: a restriction wall reaches a consumer as a refusal, not an empty success
  ✖ non-stream /v1 answers content_filter + a refusal, never stop
    AssertionError: The input did not match
      /finish_reason:\s*result\.doneReason === "restricted"\s*\?\s*"content_filter"\s*:\s*"stop"/

✖ GOAL 139: NO manifest schema has drifted from its runner
    AssertionError: arg contracts drifted from the runners.

✖ GOAL 149: 4.1's cited test-file count equals the live package.json list
    AssertionError: 4.1 cites (146) but package.json lists 151 test files

✖ GOAL 156 B: one site can no longer consume the whole global ceiling
  ✖ N concurrent acquires for one site stop at its share, and a DIFFERENT site still acquires
    AssertionError: a DIFFERENT site must still be able to acquire while the first is over its share

✖ every code the error contract DECLARES is REACHABLE — driven over loopback
  ✖ MUTATION: with the swallowing catch and the socket destroy back, the gate goes RED
    AssertionError: expected exactly the four bad-body shapes plus the oversized body to go unreachable, got 7

✖ messagesToPrompt joins text parts and drops non-text multimodal parts
```

HANDLING NOTES, so you do not waste time:
- **GOAL 149 (4.1 cites 146, package.json lists 151)**: `4.1` refers to `.brain/PRODUCTION_READINESS.md`, and its criterion text cites the hermetic test-file count. `.brain/` is the operator's private state — READ it, and the gate that checks it, and decide whether the right fix is the stale number in the doc or the gate. This doc has a history of rotting (it was caught citing a wrong count and a non-existent registry before), so treat a number-only fix as suspect until you have read the criterion.
- **GOAL 156 B** is a REGRESSION from this session's own work and is the highest-priority item: `test/pool-watchdog-fairness.test.ts` asserts a different site can still acquire while the first is over its share, and it does not. `src/prompt/pool.ts` gained a per-site reservation in the last wave. Determine whether the per-site cap is over-constraining (a real bug — it would serialise sites and defeat the purpose) or the test is wrong. **Establish a BASELINE at HEAD~1 in a `git worktree` under /tmp — never `git stash` in a shared tree — so you can state pre-existing vs introduced with evidence.**
- **GOAL 100 (`/health must carry posture`)**: the previous wave's `/health` stuckness block was inserted between the `/health` route and the `posture:` line, widening a 400-character window that was **already failing at HEAD**. A prior agent measured the gap as 1784 chars at HEAD vs 2038 after. Confirm that, then decide: the gate's 400-char window is a design nobody would defend, and the honest fix is probably to make the pin measure the real property (does the response CARRY the posture) rather than how close two strings are in the source. **That is a legitimate gate rewrite and you must say so explicitly as one.** But first prove whether the response actually carries the posture block — if it does not, this is a REAL BUG and the gate is right.
- **GOAL 102 / `test/prod-restart-policy.test.ts sync-call#1 (needs timeout)`**: a real, ungated `execSync`/`spawnSync` in that test with no timeout. That gate is the repo's own "the measuring instrument must be trustworthy" rule and it is RIGHT. Fix the test, not the gate.
- **GOAL 109** is a source-SHAPE pin (a regex over `src/prompt/openai.ts`). Determine whether the behaviour it guards still holds and the code merely MOVED or was reformatted, or whether the behaviour regressed. A regex expecting an exact ternary shape is a fragile pin; if the behaviour is intact, the honest fix is to make the pin assert the BEHAVIOUR (what `finish_reason` is returned for a restricted answer) rather than a source string — and to say that is what you did.
- **GOAL 139 arg contracts drifted** and **`messagesToPrompt`** and the **error-contract MUTATION sub-test** each need their own diagnosis from the source.

VERIFY:
- For EVERY file you touch, run it BEFORE and AFTER and report both counts, so pre-existing vs introduced is stated with evidence.
- `timeout -k 5 200 npx tsc --noEmit` 0 · `timeout -k 5 240 npm run typecheck` 0.
- **Do NOT run the full `test:unit` or `npm test`** — CI owns it, and a pipeline is running.
- If you add a test file, register it in `package.json`'s `test:unit` AND update `README.md`'s "N hermetic unit-test files" to the DERIVED number, or `test/doc-numbers-truth.test.ts` goes red.
- For every gate you retarget or rewrite, add a MUTATION proof: break the property it guards, confirm RED, restore, confirm GREEN. **A gate nobody can fail within a week gets deleted, and then the property is unguarded forever.**
- Anti-vacuity: any assertion you write must FAIL LOUDLY when its target is absent. A silent `indexOf` → -1 → whole-file slice is a real bug class in this repo's history (it made a set of provisioning assertions vacuous for a whole fold).

BOUNDS:
- You may modify: the specific source files and test files needed for the items above, `package.json` (registration only), `README.md` (count only), `.brain/PRODUCTION_READINESS.md` (only the stale count/criterion text, only if that is the honest fix).
- Do NOT touch the four daemon-requiring test files named above, `src/prompt/pool.ts`'s per-site policy (unless GOAL 156 B proves it is the bug — then fix it minimally and say so), or anything under `scripts/**`.

REPORT BACK (terse, this exact shape):
- A TABLE: each failing test → which side was genuinely wrong (code / gate / doc) → the evidence that decided it
- FILES CHANGED (path + one line each)
- **FOR EVERY GATE YOU RETARGETED OR REWROTE, SAY SO EXPLICITLY AND EXPLAIN WHY THE OLD PIN WAS WRONG** — this is the most important section of your report
- MUTATION PROOF output per rewritten gate
- BASELINE + AFTER results per file, with an explicit pre-existing-vs-introduced statement
- tsc / typecheck / doc-numbers-truth results
- ANYTHING you could not fix, and why
- HONESTY NOTE: what you could not verify
Do not claim anything you did not run.
