You are an L2 agent. Child level: L2. You do EXACTLY the narrow task below. You MUST NOT widen scope, must NOT touch any file outside the ones named, and MUST NOT spawn further subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)
BASELINE worktree already exists at /tmp/ui2api-base (git worktree of HEAD~1, node_modules symlinked). NEVER use `git stash`, `git add`, `git commit`, or any git command that mutates the shared tree.

FAILING (verbatim from CI):
```
✖ GOAL 139: NO manifest schema has drifted from its runner
    AssertionError: arg contracts drifted from the runners.
```
OWNED BY YOU: `test/registry-args-drift.test.ts`. You may need to READ `test/registry-args-truth.test.ts` and `test/capability-dispatch.test.ts` to understand the surface. You may modify `src/capabilities/*.ts` runners ONLY IF you prove a real drift in a runner's arg handling; otherwise your change is confined to the test.

THE CENTRAL RULE: a gate is only wrong when it pins an ASPIRATION or a SOURCE STRING THAT MOVED. It is RIGHT when it pins a BEHAVIOUR. This gate's NAME claims a real invariant ("NO manifest schema has drifted from its runner") — that is a behavioural contract, and its assertion must actually compare the manifest's declared arg schema against what the runner actually reads/accepts. Before you decide anything, find out what the gate ACTUALLY compares. Then determine which side drifted:
- If a runner genuinely no longer honours a manifest-declared arg (real drift), fix the RUNNER (or the manifest) — the gate is right.
- If the gate compares the wrong things (e.g. it string-matches source, or compares against a stale duplicate list, or its manifest-side table was never derived from the real manifests) so it reports drift where none exists, that is a gate bug — fix the gate, and SAY EXPLICITLY that you rewrote a gate and why the old comparison was wrong.

Also check for the anti-vacuity failure mode: if the gate builds a list and an `indexOf`/lookup returns -1, does it silently skip an entry (making the whole check vacuous for that entry)? A silent -1 → skip made a set of assertions vacuous for a whole fold in this repo's history. If you find that, fix it so absence is a LOUD failure, and prove it with a mutation.

MANDATORY MUTATION PROOF for any gate you change: break the property (make one runner read an arg the manifest does not declare, or remove a declared arg from a manifest / add a phantom one), confirm the test goes RED and says so loudly, then restore and confirm GREEN. Paste the actual output for both directions. A gate nobody can fail within a week gets deleted and the property is unguarded forever.

HARD ANTI-VACUITY: any assertion you write must FAIL LOUDLY when its target is absent. Never let a missing target silently narrow a slice.

VERIFICATION YOU MUST RUN AND REPORT (all with timeouts, BEFORE and AFTER, reporting # tests / # pass / # fail each time):
- `timeout -k 5 200 npx tsx --test test/registry-args-drift.test.ts`
- `timeout -k 5 200 npx tsx --test test/registry-args-truth.test.ts`
- `timeout -k 5 200 npx tsx --test test/capability-dispatch.test.ts`
- and all of the above with workdir /tmp/ui2api-base, to establish pre-existing vs introduced.
- `timeout -k 5 240 npm run typecheck` at the end.
Do NOT run the full `test:unit` or `npm test` — CI owns the full suite and a pipeline is running. Per-file bounded runs only. Every command needs a real timeout; exit 124 is a named failure you must report.

Do NOT touch: test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, test/kimi-native-tool-readback.test.ts (another agent owns those), src/prompt/pool.ts, or anything under scripts/**.

REPORT BACK, terse, exactly these sections:
1. TABLE: failing test → which side was genuinely wrong (code / gate / manifest) → the evidence that decided it. Include the actual list of drifted args/packages the gate produced.
2. FILES CHANGED (path + one line each).
3. For EVERY gate you retargeted or rewrote: say so EXPLICITLY and explain why the old comparison was wrong. Most important section.
4. MUTATION PROOF: exact commands + RED output + GREEN output.
5. BASELINE vs AFTER counts, with an explicit pre-existing-vs-introduced statement.
6. Anything you could not verify — be honest, claim nothing you did not run.
