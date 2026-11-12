You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: find and fix DUPLICATED OWNERSHIP of a fact, across the whole repository — not one file. You may nest subagents (dispatch them for independent SEARCHES, which is what this task is mostly made of). Do not work on other goals.

## WHY THIS TASK EXISTS — it is the single most-repeated defect class in this repo

This session found the SAME defect five separate times, in five unrelated places:

1. The account-refusal SENTENCE was defined twice — `error-redaction.ts` and `consumerAccountRefusal()` — and the two copies had **already drifted**, so a consumer could be handed two different sentences for one condition.
2. The concept-word vocabulary was typed THREE times — once derived in `consumer-surface.ts`, and twice hand-written in `error-redaction.ts` (a 15-word delete rule and an 8-word re-check). Two of the three were **leaking six words to consumers**.
3. `MODEL_ANSWER_CLASSES` was a hand-typed 4-name list under a comment claiming it was "the closed class vocabulary this reader can interpret", with **no import** from the module that defines the classes and **zero consumers**. It could not drift-detect, because nothing connected it.
4. The consumer-prose gate hard-coded four concept words as regexes when the code named them as things it EXECUTES — so the "closed list" was narrower than the thing it described, with live holes.
5. The commit-map's documented orientation was wrong in BOTH the script comment and (briefly) would have been wrong in the runbook.

**Every one of these was a fact with more than one owner, and in every case the copies had already diverged.** That is the signature: duplication does not stay in sync, it drifts.

## YOUR JOB

1. **Build the inventory.** Find facts in this repository that are asserted in more than one place and could drift. Candidate classes to search for, each of which has ALREADY been found once, so they are proven to exist:
   - a user-facing MESSAGE or sentence defined in more than one module;
   - a list (of classes, knobs, paths, sites, capability ids, forbidden words) re-typed instead of derived or imported;
   - a COUNT or NUMBER restated in prose that the code could compute;
   - a documented FORMAT or column order stated in more than one file;
   - a CLI command, file path, or env-var name written out in a doc AND in code, where one could change without the other.
   Method matters: derive candidates from the CODE (exports, constants, literals, regexes) and then search the DOCS and other modules for each. A candidate is only real if you can name the two places AND a concrete way they could disagree.

2. **Rank by blast radius × likelihood of drift.** A message a consumer can see twice, or a list that gates a safety property, outranks a comment. Say why each is ranked where it is.

3. **FIX the top items**, in this order of preference:
   - **DERIVE** the second copy from the first, so it cannot drift (best);
   - **IMPORT** the single owner (next best);
   - if a fact genuinely must appear in prose for a reader, make a TEST that asserts the prose matches the code, so the drift is caught rather than prevented (acceptable, and still much better than nothing).
   **Do not delete a fact that a reader needs.** Converting a documented statement into "see the code" is not a fix; it moves the problem to the reader.

4. **Prove every fix red-then-green**, and name the mutation for each. A fix with no mutation is an opinion.

5. **Report what you did NOT fix and why.** A ranked list of remaining duplicate owners is a real deliverable and probably more useful than a small number of fixes. Do not manufacture fixes to look productive.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- **Do NOT `git checkout`, `git stash`, or `git reset` ANYTHING.** An earlier `git reset --hard` in this worktree destroyed a running lane's in-flight work. Every file you did not write is sacred. If you need to compare against a committed state, use `git show <ref>:<path>` and never write to the worktree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `package.json`, or `README.md`. Report exact edits.
- **Prefer extending EXISTING test files.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` both clean.
- **Every subprocess/network call in a test MUST carry a timeout or kill** — `test/test-timeout-discipline.test.ts` enforces it and caught me within the hour.
- **Do not weaken an assertion to make a test pass.**
- **Prove gates go red by mutation and name the mutation.** If it does not fire, establish whether the gate is broken or you mutated the wrong thing — that happened three times today, once because I mutated a prose sentence when the gate pinned an HTML anchor, and once because I misspelled the operator's own GitHub handle in my own test and wrongly suspected the gate.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE.
- Never print secret material. This repo has a knob table and a publication gate; do not weaken either, and do not touch `.brain/**`, `capabilities/**` package data, or `scripts/ci/make-public-repo.sh`'s scan logic (its COMMENTS were fair game and are already fixed).

## DELIVER
1. The inventory: each duplicated fact, its two-or-more owners by `file:line`, and a concrete way they could disagree. Ranked.
2. For each item you FIXED: which strategy (derive / import / pin), the change, and the mutation that proves it.
3. For each item you did NOT fix: why, and what it would take.
4. How you searched — so the next lane can extend the search rather than repeat it. Name the queries/greps that found the proven-existing cases.
5. Real command output: test counts and BOTH tsc runs.
6. What you could NOT determine, named plainly.
