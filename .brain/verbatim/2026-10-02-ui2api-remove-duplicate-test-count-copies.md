You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: DELETE restated copies of a number.** This is a subtraction job, not an addition job. Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **Every command carries a real timeout** — see rule 1.
4. **Never believe a gate until you have watched it fail.**

## THE PROBLEM — measured today

"How many test files exist" has **FOUR** hand-maintained owners:

1. `package.json`'s `scripts["test:unit"]` file list — **the real one**
2. `README.md` line ~203: `npm run test:unit   # 167 hermetic unit-test files …`
3. `README.md` further down: a sentence beginning ``The `167` is the real length of the file list…``
4. `.brain/PRODUCTION_READINESS.md` §4.1: a criteria row citing ``README count == live `package.json` list (167)``

**This session added four test files and the count moved 159 → 161 → 163 → 165 → 166 → 167. Every single step was a manual four-place edit.** Two lanes in one wave collided on exactly those lines because both had been told to update them.

The cost is now measured: **three consecutive CI pipelines went red** on this one number, and the doc gates exist only to catch what a human failed to maintain.

## THE JOB — SUBTRACT, DO NOT ADD

**Delete the restatements so the number has ONE owner.** The gates already compute the live figure from `package.json` and compare — so the checks can exist **without the documents restating the number**.

Concretely:
- `README.md`: remove the figure from the command comment and from the prose sentence. **Keep the instruction on how to derive it** — the sentence is useful precisely because it tells a reader to run a command rather than believe a number. Replace the number with the command, or with wording that points at `package.json` as the owner.
- `.brain/PRODUCTION_READINESS.md` §4.1: remove the parenthesised figure **but keep the claim**, restated so it no longer carries a copy of the number.

## THE CONSTRAINT THAT DECIDES HOW FAR YOU GO

`test/readiness-evidence-truth.test.ts` currently asserts:
- `4.1` cites at least one parenthesised count — with the message *"4.1 cites no parenthesised count any more — re-pin it"* — and
- **every** parenthesised number in that cell equals the live list.

If you delete the figure, the first assertion FAILS by design. **That assertion is now encoding the duplication**, and it is the thing you must change: the gate's job is to verify the *claim* ("README count == live package.json list"), not to require a copy of the number to exist.

**So: update that assertion to check the CLAIM rather than require a restatement.** Be careful — this gate was hardened once already, because invisible ANSI escapes made it report *"cites no parenthesised count any more — re-pin it"* when the number was in fact present and correct. **A correct number was reported as a missing one.** Your change must not reintroduce a failure mode that says "re-pin" when the state is fine. Read that test's history in the file's comments before you touch it.

**If you conclude the gate genuinely cannot verify the claim without a restated number, say so and do not force it** — a weakened gate is worse than a duplicated number. Report the reasoning and stop.

## WHAT "DONE" MEANS

1. The number appears in **one** place (`package.json`'s list), or nowhere but that list.
2. Every affected gate still passes, and the ones you changed are changed **honestly** — the assertion now checks the claim, not the copy.
3. **Proof the gates still bite:** show that a wrong figure, if reintroduced, is still caught. If the README figure is gone, prove the gate catches some *other* wrong restatement — or state plainly that the check now rests on something else and name what.
4. `npx tsc --noEmit` and `npm run typecheck` clean.

## REPORT BACK (concise — this is what survives)

- every place you deleted a restatement, with the before/after text
- exactly what you changed in `readiness-evidence-truth.test.ts` and why that is not a weakening
- the anti-vacuity proof: what still makes these gates red
- whether any figure remains, and where — a full list, so the claim "one owner" can be checked
