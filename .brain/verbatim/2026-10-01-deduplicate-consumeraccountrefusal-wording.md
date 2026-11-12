You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a DUPLICATED OWNER in the consumer surface. You may nest subagents (depth cap 5) for independent slices. Do not work on other goals.

## THE DEFECT (runner-up #2 in `.brain/verbatim-goals.md`, verbatim)

> `#2 error-redaction.ts duplicates the account-refusal wording that consumerAccountRefusal() now owns`

So the same account-refusal message is defined in two places. That is a real defect and not cosmetic: when the wording changes, one copy changes and the other does not, and a consumer then sees two different refusals for the same condition. This repo has already been bitten by exactly this shape — a credential gate that "tests" a string that a redaction step had replaced, so the gate asserted on `"REMOVED"` and proved nothing.

## WHAT TO DO

1. Read `.brain/verbatim-goals.md` and find `consumerAccountRefusal` and its true owner. Find the duplicate in `src/runtime/error-redaction.ts` (or wherever it actually lives — verify, do not assume the path).
2. Determine which copy is authoritative and which is the duplicate. State the evidence.
3. Delete the duplicate and route every caller through the single owner. **Do not leave a re-export shim that keeps two ways to reach the same string** unless there is a concrete caller that needs the old path — if you add a shim, justify it and pin it with a test that fails if the shim is used.
4. **Prove red-then-green.** There must be a test that goes RED when the duplicate is present and GREEN when it is gone. A grep-based "there is only one definition" assertion is acceptable and is often the strongest form here, but it must be a real gate, not a comment. Also confirm no consumer-facing string changed: the exact refusal text a consumer sees must be BYTE-IDENTICAL before and after, and a test should assert that so a refactor cannot quietly alter a user-visible message.
5. Sweep for the same duplication elsewhere: is this the ONLY place a message is defined twice? Report what you find even if you do not fix it.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. If a count or doc must change, report the exact edit and I will apply it.
- **TWO typescript projects.** `npx tsc --noEmit` does NOT compile the test tree. Both must be clean: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json`.
- If you add a `test/*.test.ts` file you MUST also add it to `scripts["test:unit"]` in `package.json` and update the count in `README.md` and `.brain/PRODUCTION_READINESS.md` row 4.1 — but since package.json is out of your scope, instead: report the exact `package.json` line and the exact README/PRODUCTION_READINESS edits, and put your new test in an EXISTING file instead if you can. Prefer extending an existing related test file.
- **If you touch `package.json` at all, do NOT rewrite it with a regex or a JSON round-trip.** A previous lane did that and deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, leaving a bare file list, and CI failed with `sh: test/....test.ts: Permission denied`. If you must edit it, restore any prefix from `git show <ref>:package.json` and verify with `npm run test:unit` that the suite still RUNS.
- Do not weaken an assertion to make a test pass. A red gate that is correct beats a green gate that is a lie.
- Never print secret material. Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- **Report anything you could NOT prove, named plainly.** If a measurement does not reproduce, say so and say why — a previous session closed a goal on a number that was a scan artifact.

## DELIVER
1. Which copy was authoritative and the evidence.
2. The change, and the red-then-green proof quoted.
3. Proof the consumer-facing bytes did not change.
4. The duplication sweep: what else you found, fixed or not.
5. Real command output: the test counts and BOTH tsc runs.
6. Files changed.
7. What you could NOT prove, named plainly.
