You are an L2 agent. Child level: L2. You do EXACTLY the narrow task below. You MUST NOT widen scope, must NOT touch any file outside the ones named, and MUST NOT spawn further subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)
BASELINE worktree already exists at /tmp/ui2api-base (git worktree of HEAD~1, node_modules symlinked). NEVER use `git stash`, `git add`, `git commit`, or any git command that mutates the shared tree.

FAILING (verbatim from CI, commit 0a3067f):
```
✖ every code the error contract DECLARES is REACHABLE — driven over loopback
  ✖ MUTATION: with the swallowing catch and the socket destroy back, the gate goes RED
    AssertionError: expected exactly the four bad-body shapes plus the oversized body to go unreachable, got 7
```
OWNED BY YOU: `test/pool-refusal-truth.test.ts`. You may read `test/error-contract.test.ts` and `test/no-internal-error-echo.test.ts` and the error-contract source for context.

WHAT THIS IS: this test is a META-TEST — it deliberately re-introduces bugs ("the swallowing catch" and "the socket destroy") into the source, and asserts that the reachable-codes gate then goes RED on EXACTLY the expected set of codes. The failure says: when the mutation is applied, 7 codes go unreachable but the test expected 5 ("the four bad-body shapes plus the oversized body").

THE CENTRAL RULE: a gate is only wrong when it pins an ASPIRATION or a SOURCE STRING THAT MOVED. It is RIGHT when it pins a BEHAVIOUR. A mutation test that hardcodes an EXPECTED COUNT (5) is a brittle pin: the moment the error contract gains a code, or the mutation happens to also break a neighbouring path, the count moves and the test goes red even though the gate still works. But do NOT assume — you must first find out WHAT those 7 codes actually are and WHY they became unreachable.

Steps, in order:
1. Run the test and print the FULL list of the 7 codes it reports (the assertion message contains them — capture the whole array).
2. Determine, for each of the 7: is it genuinely a consequence of the mutation (so the count genuinely moved and the EXPECTATION is stale), or is it an UNRELATED pre-existing unreachability that the test happens to be catching (so the count moving is a signal about something else and the fix belongs elsewhere)?
3. CRITICAL: check whether those extra unreachables are ALREADY unreachable WITHOUT the mutation. If yes, then the gate's own baseline is off and the honest fix is to correct the baseline expectation, or better to make the assertion about the DELTA (which codes became unreachable BECAUSE of the mutation) rather than an absolute count — because a delta assertion is the behaviour and an absolute count is a rot-prone pin. If you make that change you are REWRITING a gate: say so EXPLICITLY and explain why the old pin was wrong. If instead the 7th codes ARE caused by the mutation, then the expectation must legitimately grow and you must say why each newly-unreachable code is a true consequence.
4. The mutation test must still be able to FAIL. A meta-test that can no longer detect its own injected bug is worthless — the injected "swallowing catch" and "socket destroy" MUST still turn the gate red on the codes they are supposed to affect. Prove that.

ALSO: there is a second failing sub-test in the same file in CI's trace — `every code the error contract DECLARES is REACHABLE — driven over loopback against the real daemon` was also marked failing. Determine whether that one is in the "no daemon on the CI runner" cluster that ANOTHER AGENT OWNS. If it requires a running daemon you did not start, say so explicitly in your report and LEAVE IT ALONE — do not try to fix it, and do not touch test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, or test/kimi-native-tool-readback.test.ts.

HARD ANTI-VACUITY: any assertion you write must FAIL LOUDLY when its target is absent. A silent `indexOf` → -1 → whole-file slice is a known bug class in this repo's history that made a set of assertions vacuous for a whole fold. If a code you expect to be reachable cannot be found, that must be a loud failure, not a silent skip.

MANDATORY MUTATION PROOF for any gate you change: break the property, confirm RED loudly, restore, confirm GREEN. Paste actual output both directions.

VERIFICATION YOU MUST RUN AND REPORT (all with timeouts, BEFORE and AFTER, reporting # tests / # pass / # fail each time):
- `timeout -k 5 250 npx tsx --test test/pool-refusal-truth.test.ts`
- `timeout -k 5 200 npx tsx --test test/error-contract.test.ts`
- and both with workdir /tmp/ui2api-base, to establish pre-existing vs introduced.
- `timeout -k 5 240 npm run typecheck` at the end.
Do NOT run the full `test:unit` or `npm test` — CI owns the full suite and a pipeline is running. Per-file bounded runs only. Every command needs a real timeout; exit 124 is a named failure you must report.

Do NOT touch: test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, test/kimi-native-tool-readback.test.ts, src/prompt/pool.ts, or anything under scripts/**.

REPORT BACK, terse, exactly these sections:
1. TABLE: failing test → which side was genuinely wrong (code / gate) → the evidence that decided it. Include the the full list of the 7 codes.
2. For each of the 7 codes: is it a true consequence of the mutation, or pre-existing unreachability? Give the evidence.
3. FILES CHANGED (path + one line each).
4. If you RETARGETED or REWROTE a gate: say so EXPLICITLY and explain why the old pin was wrong. Most important section.
5. MUTATION PROOF: exact commands + RED output + GREEN output, and proof that the injected bug is still DETECTED (the meta-test is not vacuous).
6. BASELINE vs AFTER counts, with an explicit pre-existing-vs-introduced statement.
7. Anything you could not verify — be honest, claim nothing you did not run.
