You are child level **L2**. You own ONE artifact: a new gate `/home/me/Documents/projects/ui2api/test/skills-refusal-truth.test.ts` that closes the last uncovered class in the skills family — **negative claims**.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/skills-refusal-truth.test.ts`), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
**Six agents have died on nearby slices by building everything in context before writing.** Create a minimal compiling PASSING file within your first ~10 tool calls, `git add` it, then grow it in passes, running after each. **A partial-but-green file beats a complete design in your head.**

## Why you exist — the gap, measured
`test/skills-truth.test.ts` has five checks and **all five are TOKEN checks**: frontmatter/name, routes registered, knobs exist, site ids resolve, no bare counts. **Not one executes a described workflow.** So it passed *"ACP comes via `hub run --acp`"* **while that path was provably dead**, because the sentence was accurate about every name it used. It also passed **16 drifted line-number cites**. Semantic truth is not derivable from token existence.

**The cheapest class to pin is NEGATIVE claims — the refusals — because each has a STABLE LITERAL in `src/`.** Measured right now:
```
"unknown flag "                             -> in 2 skills
"publish-refused:"                          -> in 0 skills
"refusing to bind the ACP server to"       -> in 0 skills
```
So the gate you build **should fire twice immediately, on real gaps.** That is the proof it bites.

## What to build
A gate that, for each refusal-emitting command a skill names, requires the skill to carry the **literal refusal text** from the source. Concretely, derive from `src/` (never hand-list):
- the set of stable refusal literals — start from what actually exists: grep `src/` for the emitted strings (`unknown flag `, `publish-refused:`, `refusing to bind the ACP server to`, and any others you find in the refusal seams you can locate: `generateTargetRefusal`, `numericFlagRefusal`, `needsCompanionRefusal`, `unknownFlagRefusal`, `vaultTightenModeArg`, `resolveAcpBindHost`, and the publish refusal);
- **which commands/flags emit each**, from the code — not from a hand-written table;
- then: **if a skill names that command or flag, it must carry the literal** (or a distinctive stable fragment of it).

**Design it so the failure is a MISSING-TOKEN failure, not a judgement call.** That is the whole point: *"the skill forgot a refusal"* is currently an unfalsifiable omission, and you are converting it into something a machine can fail.

## Rules
- Create ONLY the one new test file. Do NOT edit `skills/**` — **the gate is EXPECTED to go red against the current skills, and that redness is the deliverable.** Do NOT edit `src/**`, `AGENTS.md`, `package.json`, or any existing test. If a skill is genuinely missing a literal, **report which skill and which literal** — a later lane fixes them.
- Do NOT commit or push. You MAY `git add` **only your new file** (`test/gate-wiring.test.ts` R4 reads the git INDEX and `test:unit` enumerates).
- `package.json`'s `test:unit` **ENUMERATES** — you will need to add your file in alphabetical position. **Report that you did.**
- Assert inside real top-level `test(...)` calls, never a bare `describe` body (`test/assertions-are-counted.test.ts` enforces this).
- **A gate that misfires gets skipped, and a skipped gate is worse than none.** If your rule would fire on a skill that is legitimately fine, that is a HIGH finding about your own gate — **narrow the check, never delete it** (precedent: `test/ci-contract-knob-cites.test.ts`).
- Derive everything from the repo at run time. No hand-typed lists of literals or commands.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. **The gate fires on the two real gaps** — report the exact failures, naming skill + literal. **If it fires on nothing, it is vacuous and that is a failure of your gate, not a clean result.**
2. **It does NOT fire on skills that are legitimately fine** — prove that too.
3. **Mutation-prove it:** in a scratch copy, remove a literal from a skill and show your gate catches it; and make the derivation return an empty set and show the gate notices rather than passing vacuously.
4. `timeout -k 5 200 npx tsx --test test/skills-truth.test.ts` · `test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` · `test/doc-numbers-truth.test.ts` — all still pass, real counts.
5. `timeout -k 5 200 npx tsc --noEmit -p tsconfig.test.json` — clean.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
7. `timeout -k 5 30 git diff --stat` — only your file (+ `package.json`).

## Return — terse, lead with the VERDICT
1. **Does the gate fire on the real gaps, and how many?**
2. The refusal literal set you **derived** (names + where each lives in `src/`), and how you derived command→literal association without a hand-typed table.
3. Mutation proof, with real output.
4. **Every skill you found to be missing a literal** — skill path + which literal + why it needs it. This list is the next lane's work, so be exact.
5. Any false positive you hit and how you narrowed it.
6. Each verification output.

Do not end mid-sentence. If you run short, deliver the gate plus an honest statement of what is unfinished.
