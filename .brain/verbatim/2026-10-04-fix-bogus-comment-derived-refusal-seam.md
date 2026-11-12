You are an L1 goal-agent in /home/me/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch any other file, may NOT re-plan, may NOT widen scope. You MAY spawn L2 children for narrow sub-steps.

## THE DEFECT
`test/skills-refusal-truth.test.ts` derives "refusal seams" from `src/`, and derives an ANCHOR token per seam. A skill that names a refusal-emitting command/flag/env must carry that anchor verbatim.

**One of the 13 derived seams is a COMMENT FRAGMENT, not a refusal.** The anchor is literally:
```
ANCHOR|"s own honest\n            // refusal"
```
It originates from the JSDoc block comment at `src/prompt/http.ts:876-881` (line 881 reads ` * pool's own honest liveness probe say, and is the pool in attach mode. That is`). **A gate that can be satisfied by pasting a comment fragment into a skill is a gate that does not gate.** It causes no failure today only because no skill happens to name the associated command — it is a latent trap.

## EVIDENCE I HAVE ALREADY GATHERED — use it, do not redo it
1. The seam count is **13**, not 12. `git show HEAD:test/skills-refusal-truth.test.ts` (before this round's gate work) derives 11; the round added the parser-derived `malformed value for` seam, which would make 12. The extra one is this comment fragment.
2. The gate has a `stripJsComments` helper at `test/skills-refusal-truth.test.ts:65`, called at line ~509.
3. **I reimplemented `stripJsComments` faithfully in a throwaway probe and ran it over `src/prompt/http.ts`. Result: length preserved, and only TWO lines survived stripping — 1215 and 1416 — both of which are `//` comments living INSIDE string literals, which is CORRECT behaviour.** Lines 876-881 were blanked properly.
4. **So either the gate's own `stripJsComments` differs from a faithful implementation, or the comment-fragment seam arrives through a DIFFERENT extraction path that never calls it.**

That fork is exactly where you should start. Read `stripJsComments` in full (line 65 onward — I only inspected 65-85, so read to wherever it actually ends) and read the seam-derivation code around line 509. Establish WHICH of the two it is, with a command, not by reading alone.

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Before reading anything else, append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` with: agent id, LEVEL (L1), rung (EXECUTE), parent (L0), artifact (`test/skills-refusal-truth.test.ts`), start time, and the timestamp of that first action.

## GLOBAL CONSTRAINTS
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry.
- Never fabricate a round trip. An unearned green is a FAILURE.
- **NEVER copy or execute the real gate file to "test" it — a previous lane copied it into /tmp, which risks acting on a stale copy. Read the real file and, if you need a scratch harness, IMPORT the real functions rather than duplicating them.**
- **Do NOT weaken the gate to make it pass, and do NOT delete a seam to make the count read 12.** The count becoming 12 is a CONSEQUENCE of removing the bogus seam, never the goal. If your fix makes the count 12 by dropping something REAL, that is a FAILURE — report it.
- Never touch `/opt/ui2api`, systemd, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault — you will get EACCES; do NOT sudo or escalate). Production stays at `999632eb`.
- Leave the machine as you found it. Scratch only under `/tmp/codeg-acp/`; clean up before reporting.
- GIT DISCIPLINE: `git add` EXACT paths only, NEVER `git add -A`/`.`. Your ONLY file is `test/skills-refusal-truth.test.ts`. **DO NOT commit** — the orchestrator commits and pushes at fan-in.
- Assertions live inside real top-level `test(...)` calls, NEVER in a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR STEPS
1. **Establish the root cause with a command.** Determine whether the fault is (a) `stripJsComments` itself, or (b) a derivation path that bypasses it. Report which, with the evidence.
2. **Write the FAILING test first** — a non-vacuity test asserting that **no derived anchor comes from comment text**. Make it specific enough to catch the actual defect (e.g. asserting no anchor contains a comment marker or is sourced from within a comment region), not a tautology. Run it and report the literal FAIL.
3. **Fix the root cause**, minimally. A correct `stripJsComments` handling nested/adjacent constructs is preferable to a hardcoded exclusion of `http.ts`, and a derivation-level guard is preferable to both IF the extraction genuinely cannot know it is in a comment. Choose deliberately and justify it.
4. **Verify the count is now 12** — 11 original + the one legitimately-gated parser-derived `malformed value for` seam — and prove the 11 originals are all still present and still gated. Show the before/after seam list, not just the number.
5. **Prove you did not weaken anything.** A useful falsification: confirm the gate still FAILS when a skill that names `--port` lacks the `malformed value for` anchor. Temporarily perturb a skill in a scratch copy or make the edit and revert it — but leave the tracked tree correct. Report the literal red.
6. **Full gates.** `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts test/skills-truth.test.ts` → green. Then `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → clean.
7. **Also run** `timeout -k 5 200 npx tsx --test test/gate-wiring.test.ts` → green.

## REPORT BACK (this exact shape)
1. **Root cause** — (a) or (b), with the command output that proves it.
2. **The failing test** you wrote, and its literal FAIL output.
3. **The fix**, as a diff summary, and why you chose that layer.
4. **Seam list before/after** — the actual names, showing 11 originals intact and the count at 12.
5. **The falsification at Step 5** — literal red output proving the gate still bites.
6. **Gate results** — literal pass counts.
7. **Decisions you made**, with the why.
Be honest. If a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.
