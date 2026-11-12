You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: finish a dead lane's job and leave the suite green.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.**
3. **DO NOT touch `package.json` or `README.md` content, `src/`, or `docs/`.** The doc edits are DONE and correct — see below. Your job is only the two test files.
4. **Never weaken a gate to make it pass.** That is the single failure mode this repo keeps hitting, and the reason this brief hands you the exact diagnosis instead of letting you decide from scratch.

## SITUATION

A previous lane deleted every hand-maintained copy of the test-file count, and was killed before finishing. **Its doc edits are correct and already in the working tree — do not touch them:**

- `README.md` no longer prints a figure; it explains that `package.json`'s `test:unit` list is the single owner, keeps the `node -e ...` derivation command, and states that *"if a figure is ever typed here it must equal that derivation — `test/doc-numbers-truth.test.ts` pins both directions (a wrong copy fails, and so does a state that states neither the count nor how to derive it)"*.
- `.brain/PRODUCTION_READINESS.md` §4.1 no longer cites a figure; it restates the claim.

**That README sentence is currently a LIE, and you are making it true.** Right now `npx tsx --test test/doc-numbers-truth.test.ts test/readiness-evidence-truth.test.ts` reports **21 pass / 4 fail**.

## THE EXACT DIAGNOSIS — both failures are the gates demanding the copy we deliberately deleted

### Failure A — `test/doc-numbers-truth.test.ts`

`checkReadmeFileCount(doc)` (line ~182) has two rules:
1. every figure the doc claims must equal the real one — **KEEP THIS UNCHANGED**;
2. if the doc claims **no** figure at all, it pushes `"README carries no machine-checkable unit-test file count to pin"`.

Rule 2 is what now fires, and **rule 2 is what encodes the duplication we are removing.** It should instead require that a doc which prints no figure must instead state **how to derive it** — which is precisely what the README now does.

### Failure B — `test/readiness-evidence-truth.test.ts`

The test `GOAL 149: 4.1's cited test-file count equals the live package.json list` (line ~64) asserts that §4.1 cites **at least one** parenthesised count (`"4.1 cites no parenthesised count any more — re-pin it"`), and that **every** parenthesised number in that cell equals the live list.

It must now assert: **if §4.1 cites a figure, it equals the live list** (keep that half — it is the anti-rot check), **and** §4.1 states the ownership claim, i.e. that the figure is not restated and `package.json` owns it.

## THE TRAP — read this before touching `readiness-evidence-truth.test.ts`

That file was hardened once already, for a specific reason recorded in its own comments: **invisible ANSI escape bytes in the markdown made a regex match nothing, and the gate reported "cites no parenthesised count any more — re-pin it" while the number was present and CORRECT on disk.** A correct number was reported as a missing one, which would have led the next maintainer to re-pin it — manufacturing a second copy, the exact defect being removed.

**So your replacement assertion must not be able to produce a "re-pin it" failure when the state is actually fine.** If §4.1 states the claim and cites no number, that is now a PASS. If it states the claim AND cites a number, the number must equal live. If it states neither, that is a FAIL. **Those are the three cases; pin all three.**

## WHAT "DONE" MEANS

1. Both files green — run the pair and report the counts.
2. **Anti-vacuity, all three cases proven:**
   - a doc with a **wrong** figure → still FAILS (rule 1 survives);
   - a doc with **no** figure and **no** derivation instruction → still FAILS;
   - the real `README.md` / §4.1 as they now stand → PASSES.
   Report each as before/after numbers.
3. The existing mutation tests in both files still pass, and the one at `doc-numbers-truth` line ~342 (`"a doc with a WRONG file count fails checkReadmeFileCount"`) must remain meaningful — say why it is still meaningful after your change.
4. `npx tsc --noEmit` and `npm run typecheck` clean.
5. Also run `test/doc-unverifiable-counts.test.ts` and `test/production-readiness-gate.test.ts` — they host related doc claims and may reference the figure you are changing.

## REPORT BACK (concise — this is what survives)

- exactly what you changed in each of the two files, and why neither change is a weakening
- the three anti-vacuity cases with numbers
- whether `test/doc-numbers-truth.test.ts:342`'s mutation is still meaningful, and why
- anything you find that contradicts this brief — say it plainly
