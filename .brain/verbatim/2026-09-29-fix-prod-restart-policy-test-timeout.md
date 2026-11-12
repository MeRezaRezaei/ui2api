You are an L2 agent. Child level: L2. You do EXACTLY the narrow task below. You MUST NOT widen scope, must NOT touch any file outside the ones named, and MUST NOT spawn further subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)
BASELINE worktree already exists at /tmp/ui2api-base (git worktree of HEAD~1, node_modules symlinked). NEVER use `git stash`, `git add`, `git commit`, or any git command that mutates the shared tree.

FAILING (verbatim from CI):
```
✖ GOAL 102: the measuring instrument is itself trustworthy
  ✖ every subprocess/network call in test/ is bounded (timeout or a kill)
    AssertionError: these calls can hang forever:
      test/prod-restart-policy.test.ts sync-call#1 (needs timeout)
```
OWNED BY YOU: `test/prod-restart-policy.test.ts`. You may need to READ `test/test-timeout-discipline.test.ts` to understand what the gate accepts as a bound (it is the gate; do NOT weaken it).

THIS ONE IS ALREADY DECIDED: the gate is the repo's own "the measuring instrument must be trustworthy" rule and it is RIGHT. The TEST is wrong — it contains a real `execSync`/`spawnSync`/similar synchronous subprocess or network call with no timeout. Your job is to FIX THE TEST by giving that call a real, appropriate timeout (and any kill/dispose handling the gate requires for its other call-shape), NOT to touch the gate.

Steps:
1. Read the gate (`test/test-timeout-discipline.test.ts`) to learn EXACTLY which call shapes it scans and what satisfies it (a `timeout` option? a `maxBuffer`? a kill? a specific field?). Do not guess.
2. Read `test/prod-restart-policy.test.ts` and find the offending sync call (the gate named it `sync-call#1`). Give it a real timeout sized to what that subprocess actually does — a round number that hides a hang is a defect, so pick a value with a reason.
3. Check whether the test's assertions depend on the subprocess TIMING OUT or completing. If the test currently passes only because the call happens to return fast, make sure your timeout does not change the test's meaning. If the test genuinely NEEDS a longer bound, say why and pick that.
4. Verify the whole file still passes.

HARD ANTI-VACUITY REQUIREMENT: any assertion you write must FAIL LOUDLY when its target is absent. A silent `indexOf` → -1 → whole-file slice is a known bug class in this repo's history. Assert the target was found before slicing it.

VERIFICATION YOU MUST RUN AND REPORT (all with timeouts, BEFORE and AFTER, reporting # tests / # pass / # fail each time):
- `timeout -k 5 200 npx tsx --test test/test-timeout-discipline.test.ts`
- `timeout -k 5 200 npx tsx --test test/prod-restart-policy.test.ts`
- and both of the above with workdir /tmp/ui2api-base, to establish pre-existing vs introduced.
- `timeout -k 5 240 npm run typecheck` at the end.
Do NOT run the full `test:unit` or `npm test` — CI owns the full suite and a pipeline is running. Per-file bounded runs only. Every command needs a real timeout; exit 124 is a named failure you must report.

Do NOT touch: test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, test/kimi-native-tool-readback.test.ts (another agent owns those), src/prompt/pool.ts, or anything under scripts/**.

REPORT BACK, terse, exactly these sections:
1. TABLE: failing test → which side was genuinely wrong (test / gate) → the evidence that decided it.
2. FILES CHANGED (path + one line each).
3. The exact timeout you chose and WHY that value (the reasoning, not just the number).
4. BASELINE vs AFTER counts, with an explicit pre-existing-vs-introduced statement.
5. Anything you could not verify — be honest, claim nothing you did not run.
