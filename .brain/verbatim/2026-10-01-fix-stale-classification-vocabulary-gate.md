You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a STALE classification record. You may nest subagents (depth cap 5). Do not work on other goals.

## THE DEFECT (runner-up #5 in `.brain/verbatim-goals.md`, verbatim)

> `#5 the record's prose (classVocabularyGap, honestyRule, classificationRule) does not enumerate classes 7-9 and is now partially stale`

Read the full runner-up line in the goals index first — it is the specification.

## THE PROBLEM, as I understand it — verify it before acting

This repo classifies verified model/site conditions into named classes (there is a `WorkerHealth`-style vocabulary, a `capabilities/model-verification.json`, and a `src/prompt/verification-class.ts` with named refusal classes). There are gates that assert the CLASS VOCABULARY is complete and that the prose rules describing each class are accurate.

The claim is that classes 7, 8 and 9 exist in the code but are NOT enumerated in the gate's vocabulary/prose, so:
- the completeness gate does not actually check them, and
- the prose describing the rules has gone stale relative to the code.

A completeness gate that silently omits three of nine classes is worse than no gate: it reads as coverage.

## YOUR JOB

1. **Establish the ground truth first.** Enumerate the classes the CODE actually defines. For each, record: its name, where it is defined, and what condition it represents. Do not trust the gate's list, the prose, or this brief — the code is the only authority.
2. **Diff the three lists against each other**: classes in code, classes named in the gate's vocabulary, classes enumerated in the prose rules. Report every discrepancy precisely — missing, extra, renamed, and prose-that-no-longer-matches-code.
3. **Fix the gate so it is derived, not typed.** The highest-value fix is to make the completeness check ENUMERATE THE CODE'S OWN CLASSES rather than compare against a hand-maintained list — so class 10 cannot be added without the gate noticing. If a derived enumeration is not honestly achievable (e.g. the classes are not enumerable from a single declaration site), fall back to a pinned list that is ASSERTED EQUAL to the code's set, and say why you could not derive it.
4. **Make the stale prose true.** For each rule whose prose no longer matches the code, correct the prose to match the code — or, if the CODE is wrong and the prose is right, fix the code and say which you chose and why. Do not leave a prose rule that describes behaviour the code does not have.
5. **Prove red-then-green, and specifically prove the gate now catches the omission it previously missed.** Plant a tenth class in the code (or simulate one) and show the gate goes red. This is the anti-vacuity proof: a completeness gate that has never caught a missing class has not been shown to work. Report the mutation you used.
6. Report the resulting coverage honestly: how many classes are now actually checked, before vs after.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed and I will apply it.
- **Prefer extending an EXISTING test file over adding a new `test/*.test.ts`.** If you truly need a new one, do NOT edit `package.json` — report the exact line and I will apply it. (A previous lane regex-edited `package.json` and deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, breaking the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **Do NOT invent a class 7-9 from thin air.** If the code does not define three distinct classes, the finding is that the GOAL ENTRY IS WRONG, and reporting that is the correct outcome — not manufacturing classes to match the brief. This is important: a previous session closed a goal on a number that turned out to be a measurement artifact, and the correction had to be written afterwards.
- Do not weaken an assertion to make a test pass.
- Never print secret material. Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.

## DELIVER
1. The ground-truth class table from the CODE (name, location, condition).
2. Every discrepancy across the three lists, itemised.
3. The change, and whether the gate is now DERIVED or PINNED — with the reason.
4. The red-then-green proof, including the planted-tenth-class mutation and its result.
5. Honest coverage statement: classes checked before vs after.
6. Real command output: test counts and BOTH tsc runs.
7. Files changed.
8. What you could NOT prove, named plainly. If the goal entry itself is wrong, say so plainly and show the evidence.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.
