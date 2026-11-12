You are an L2 agent. Child level: L2. You do EXACTLY the narrow diagnosis+fix below. You MUST NOT widen scope, must NOT touch any file outside the ones named, and MUST NOT spawn further subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)
BASELINE worktree already exists at /tmp/ui2api-base (git worktree of HEAD~1, node_modules symlinked). NEVER use `git stash`, `git add`, `git commit`, or any git command that mutates the shared tree. Work ONLY inside /home/me/Documents/projects/ui2api/test/ files named below, and read src/ freely.

FAILING (verbatim from CI):
```
✖ GOAL 100: the daemon discloses its posture honestly
  ✖ served /health and /status actually carry the posture block
    AssertionError: /health must carry posture
```
OWNED BY YOU: `test/daemon-posture.test.ts` (and, ONLY IF you prove a real source bug, the minimal `src/prompt/http.ts` line — but note src/prompt/http.ts is CONCURRENTLY MODIFIED by another agent, so prefer a test-side fix and if you must touch http.ts, change the absolute minimum and say so).

THE CENTRAL RULE: a gate is only wrong when it pins an ASPIRATION or a SOURCE STRING THAT MOVED. It is RIGHT when it pins a BEHAVIOUR. You must determine WHICH SIDE IS WRONG, with evidence, and SAY SO EXPLICITLY. Editing a gate to match the code without that determination is the worst failure mode in this repo.

KNOWN LEAD: the gate reads `src/prompt/http.ts` as a STRING and requires the substring `posture:` to appear within 400 characters of the `/health` route text. A prior wave inserted a `/health` stuckness block between the route and the `posture:` line, widening the gap. A prior agent measured the gap as 1784 chars at HEAD vs 2038 after — CONFIRM THIS YOURSELF (print your own measurement).

CRITICAL DISTINCTION — do this FIRST, in this order:
1. Does the served `/health` response ACTUALLY carry the posture block at runtime? Determine this by reading the real handler code path in src/prompt/http.ts (and any shared health handler) and reasoning about what object is serialised. If the response does NOT carry posture, that is a REAL BUG and the GATE IS RIGHT — fix the source so /health genuinely returns the posture block.
2. Only if the response DOES carry posture, is the source-distance pin the thing at fault. A "400-character window between two strings in a source file" is not a behaviour — it is a proximity measurement that any edit breaks. The honest rewrite asserts the PROPERTY (the /health handler path includes/returns the posture report) rather than how close two strings are in the source. If you rewrite it, you must label that a GATE REWRITE in your report and explain why the old pin was wrong.

HARD ANTI-VACUITY REQUIREMENT: any assertion you write MUST FAIL LOUDLY when its target is absent. A bare `src.indexOf(x)` returning -1 then slicing the file into a vacuous range is a known bug class in this repo's history that silently made provisioning assertions vacuous for a whole fold. If you do a window/indexOf check, ASSERT the needle was found first (`assert.notEqual(idx, -1, ...)`) so a missing target is a loud failure, not a silent pass.

MANDATORY MUTATION PROOF for the gate (whatever form it ends in): break the property the gate guards (e.g. delete/rename the posture inclusion in the /health path in a scratch copy or by a temporary local edit you then revert), run the test, confirm it goes RED and reports the failure loudly. Then restore and confirm GREEN. Paste the actual command output for both directions in your report. A gate nobody can fail within a week gets deleted and the property is unguarded forever.

VERIFICATION YOU MUST RUN AND REPORT (all with timeouts, before AND after your change, reporting the # tests / # pass / # fail counts for each):
- `timeout -k 5 200 npx tsx --test test/daemon-posture.test.ts`
- and the SAME command in the baseline worktree: `timeout -k 5 200 npx tsx --test test/daemon-posture.test.ts` run with workdir /tmp/ui2api-base, to establish pre-existing vs introduced.
- `timeout -k 5 240 npm run typecheck` at the end.
Do NOT run the full `test:unit` or `npm test` — CI owns the full suite and a pipeline is running. Per-file bounded runs only. Every command needs a real timeout; exit 124 is a named failure you must report.

Do NOT touch: test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, test/kimi-native-tool-readback.test.ts (another agent owns those), src/prompt/pool.ts, or anything under scripts/**.

REPORT BACK, terse, exactly these sections:
1. TABLE: failing test → which side was genuinely wrong (code / gate / doc) → the evidence that decided it (include your measured character gap).
2. FILES CHANGED (path + one line each).
3. If you RETARGETED or REWROTE a gate: say so EXPLICITLY and explain why the old pin was wrong. This is the most important part.
4. MUTATION PROOF: the exact commands + output for RED and for GREEN.
5. BASELINE vs AFTER counts, with an explicit pre-existing-vs-introduced statement.
6. Anything you could not verify — be honest, claim nothing you did not run.
