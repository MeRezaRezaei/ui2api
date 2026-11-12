You are an L2 agent. Child level: L2. You do EXACTLY the narrow task below. You MUST NOT widen scope beyond the files named, and MUST NOT spawn further subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)
BASELINE worktree already exists at /tmp/ui2api-base (git worktree of HEAD~1, node_modules symlinked). NEVER use `git stash`, `git add`, `git commit`, or any git command that mutates the shared tree.

TWO FAILURES ARE YOURS, both around the OpenAI /v1 compatibility surface. `src/prompt/openai.ts` is the shared file for BOTH — you own it, so handle both in one pass, carefully, without breaking either.

=== FAILURE 1 ===
```
✖ GOAL 109: a restriction wall reaches a consumer as a refusal, not an empty success
  ✖ non-stream /v1 answers content_filter + a refusal, never stop
    AssertionError: The input did not match
      /finish_reason:\s*result\.doneReason === "restricted"\s*\?\s*"content_filter"\s*:\s*"stop"/
```
Known lead (VERIFY YOURSELF, do not trust this): `src/prompt/openai.ts:1227` currently reads
`finish_reason: result.doneReason === "restricted" ? "content_filter" : toolCall ? OPENAI_TOOL_CALL_FINISH_REASON : "stop",`
i.e. the ternary now has a NESTED toolCall branch, so the regex (which expects `: "stop"` right after `"content_filter"`) no longer matches.

THE CENTRAL RULE: a gate is only wrong when it pins an ASPIRATION or a SOURCE STRING THAT MOVED. It is RIGHT when it pins a BEHAVIOUR. Here the gate is a REGEX OVER SOURCE TEXT expecting an exact ternary shape — a source-shape pin, not a behaviour. BUT: you must FIRST determine whether the BEHAVIOUR it guards still holds or whether the behaviour REGRESSED. Do not assume.
- If a restricted answer still yields `finish_reason: "content_filter"` plus a `refusal` string at runtime, the behaviour is intact and the regex is a fragile pin that merely broke when the line was reformatted / a toolCall branch was added. The honest fix is to make the gate assert the BEHAVIOUR (what finish_reason is returned for a restricted result) instead of a source string, and you must label that a GATE REWRITE and say why the old pin was wrong.
- If the behaviour actually regressed (a restricted answer can now come back as `stop`), that is a REAL BUG — fix the source and leave the gate alone (or tighten it).
Prefer proving the behaviour by EXERCISING the real function with a crafted result object over a real/in-process request, rather than by reading. Read `test/restricted-verdict-reaches-consumer.test.ts` first to see what it already does and why it fell back to a regex.

=== FAILURE 2 ===
```
✖ messagesToPrompt joins text parts and drops non-text multimodal parts
```
Lives in `test/openai-surface.test.ts`, testing `messagesToPrompt` in `src/prompt/openai.ts`. Diagnose which side is wrong: does `messagesToPrompt` actually fail to join text parts / drop non-text multimodal parts, or has the signature/return shape moved and the test be pinning a stale shape? Establish with evidence. Fix whichever side is genuinely wrong.

HARD ANTI-VACUITY REQUIREMENT: any assertion you write MUST FAIL LOUDLY when its target is absent. A silent `indexOf` → -1 → whole-file slice is a known bug class in this repo's history that silently made a set of assertions vacuous for a whole fold. If you keep any source-regex pin (you may need one as a cheap secondary check), assert the needle was FOUND first (`assert.notEqual(idx, -1)`) so absence is a loud failure. Better: reduce reliance on source regexes in favour of executed behaviour.

MANDATORY MUTATION PROOF for any gate you retarget or rewrite: break the property it guards (make a restricted answer return `stop`, or make messagesToPrompt drop text parts), confirm the test goes RED and says so loudly, then restore and confirm GREEN. Paste the actual output for both directions. A gate nobody can fail within a week gets deleted and the property is unguarded forever.

VERIFICATION YOU MUST RUN AND REPORT (all with timeouts, BEFORE and AFTER, reporting # tests / # pass / # fail each time):
- `timeout -k 5 200 npx tsx --test test/restricted-verdict-reaches-consumer.test.ts`
- `timeout -k 5 200 npx tsx --test test/openai-surface.test.ts`
- `timeout -k 5 200 npx tsx --test test/openai-full-contract-truth.test.ts` (it also greps content_filter — make sure you did not break it)
- and all of the above with workdir /tmp/ui2api-base, to establish pre-existing vs introduced.
- `timeout -k 5 240 npm run typecheck` at the end.
Do NOT run the full `test:unit` or `npm test` — CI owns the full suite and a pipeline is running. Per-file bounded runs only. Every command needs a real timeout; exit 124 is a named failure you must report.

Do NOT touch: test/prod-live-chat-surface.test.ts, test/prompt.test.ts, test/prod-e2e-deploy-proof.test.ts, test/kimi-native-tool-readback.test.ts (another agent owns those), src/prompt/pool.ts, or anything under scripts/**.

REPORT BACK, terse, exactly these sections:
1. TABLE: each failing test → which side was genuinely wrong (code / gate) → the evidence that decided it.
2. FILES CHANGED (path + one line each).
3. For EVERY gate you retargeted or rewrote: say so EXPLICITLY and explain why the old pin was wrong. Most important section.
4. MUTATION PROOF: exact commands + RED output + GREEN output, per rewritten gate.
5. BASELINE vs AFTER counts, with an explicit pre-existing-vs-introduced statement.
6. Anything you could not verify — be honest, claim nothing you did not run.
