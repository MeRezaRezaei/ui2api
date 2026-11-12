You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a DUPLICATED LIST that a previous lane explicitly flagged and did NOT fix. You may nest subagents. Do not work on other goals.

## THE DEFECT

A previous lane closed runner-up #3 (the consumer-prose mechanism-word gate) and reported, in its "what I could NOT prove" section, verbatim:

> `error-redaction.ts` still has its own hand-written list (line 151/200) with the same concept words in a second place. I did not unify them — that is a separate change, and the interaction is unverified.

So there are now TWO lists of mechanism/concept words:
- `src/prompt/consumer-surface.ts` — the one just made DERIVED, with `mechanismTermsIn()`, a `DECLARED_EXCEPTIONS` list, an `automation-library` class and six case-insensitive families. It derives its obligations from what the code actually EXECUTES (browser binary paths, readiness-check programs, launch flags), plus one declared exception (`CDP`) with a recorded reason.
- `src/prompt/error-redaction.ts` around lines 151 and 200 — a hand-written list with the same concept words, which is exactly the rot the previous lane removed from the other file.

## WHY THIS IS WORTH FIXING RATHER THAN TIDYING

This repo has now been bitten by this exact shape repeatedly, and the record is worth honouring:
- a credential gate that asserted on a string a redaction step had already replaced, so it proved nothing;
- a "typed in exactly one file" gate that counted FILES, so a second copy in the owning file stayed green;
- a completeness gate that omitted three of nine classes while reading as coverage.

A hand-written list of concept words, duplicated in a second file, is the same defect: it will drift, and nothing will notice.

## YOUR JOB

1. **Read both files and establish the ground truth.** What exactly does `error-redaction.ts` list, where is it used, and how does it INTERACT with `consumerProse` from `consumer-surface.ts`? The previous lane called the interaction "unverified" — verify it. Does one call the other? Are they applied to the same text in sequence? Can a word be redacted twice, or does one suppress the other?
2. **Decide the correct owner** and justify it with evidence. Two plausible answers: (a) `consumer-surface.ts` owns the vocabulary and `error-redaction.ts` imports it; (b) the two lists are genuinely different concerns and should be merged into one shared derivation. **Choose based on what the code actually does, not on which file is newer.** If they turn out to serve different purposes, say so — "they are not duplicates" is a legitimate finding, and reporting that honestly is better than manufacturing a unification.
3. **Make the change** so there is ONE place the concept vocabulary is defined, and the second site consumes it. If the second list's words are NOT in the derived set, say which are missing and why — do not silently drop a word to make the two lists match.
4. **Prove red-then-green, and prove the INTERACTION**, since the previous lane flagged it as unverified: plant a word that both lists would redact, and show what the composed output actually is — once, not twice, and not mangled. If double-redaction is possible, that is a real defect and fixing it is in scope.
5. **Preserve behaviour.** Whatever the seam emits today for a given input, it must emit the SAME bytes after your change unless the old behaviour was itself wrong. If you change an output, that change is a finding to report prominently, with the before and after quoted.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes are working in this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed and I will apply it.
- **Prefer extending an EXISTING test file.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **Do not widen a gate until it cries wolf.** The previous lane measured that "redact any capitalised non-site token" catches 276 ordinary tokens including Answer, Capability, Search, Tool, model, session, and rejected it. If your change makes the redaction broader, MEASURE the false-positive count on ordinary consumer prose and report it. A gate that catches 276 ordinary words catches nothing.
- Do not weaken an assertion to make a test pass.
- **A gate you have not watched go red is a decoration.** Prove red-then-green by mutation, and report the mutation you used. Note that a mutation which does not fire may mean the gate is broken OR that you mutated the wrong thing — both happened today, so say which it was.
- Never print secret material. Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.

## DELIVER
1. Ground truth: what `error-redaction.ts` lists, and the measured interaction with `consumerProse`.
2. Your decision on the owner and the evidence for it — including "they are not duplicates" if that is the truth.
3. The change, and the red-then-green proof quoted, with the mutation named.
4. Proof of the interaction: a word both lists would touch, and the composed output.
5. Whether any emitted bytes changed, with before/after. Prominent if yes.
6. Your false-positive measurement on ordinary prose, if you widened anything.
7. Real command output: test counts and BOTH tsc runs.
8. Files changed.
9. What you could NOT prove, named plainly.
