You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a GATE THAT NO LONGER TESTS WHAT IT CLAIMS TO TEST. You may edit exactly ONE file. Do NOT spawn subagents.

## THE DEFECT (already diagnosed — your job is to fix it and prove it)

`test/brain-publication-gate.test.ts`, around lines 261-263, asserts against the literal string `"REMOVED"`.

Here is why that is a real bug and not a style nit. The sanitizer `scripts/ci/make-public-repo.sh` passes `git filter-repo --replace-text` to redact the operator's real infrastructure addresses out of the PUBLIC copy. `--replace-text` rewrites each matched literal to the token `REMOVED`. So the assertion is now:

    "the public copy must not contain 185.204.197.242"   →   written as
    "the public copy must not contain the string REMOVED"

Those are different claims. The first says the address is gone. The second says a placeholder is absent — which is satisfied by the redaction machinery having STOPPED WORKING, or by the addresses never having been there, or by the filter being run with the wrong flag. **The gate passes when the thing it exists to prevent happens**, and it has been passing for exactly that reason. A gate that cannot fail on the condition it names is worse than no gate, because it is read as coverage.

Worse: because the gate asserts against `REMOVED`, it would also FAIL for the wrong reason if someone ever legitimately used the word "REMOVED" in ordinary prose, so it is simultaneously blind and brittle.

## WHAT TO DO

1. Read `test/brain-publication-gate.test.ts` fully, and read the relevant part of `scripts/ci/make-public-repo.sh` (the `--replace-text` block and the scan classes) to understand exactly what the redaction emits and where.
2. Determine the CORRECT claim. The gate should assert that the PUBLIC copy contains **neither** the real literals **nor** an unredacted remnant — and, importantly, that the redaction actually HAPPENED (positive proof it is working), not merely that a placeholder is missing. A useful shape is: build a small fixture, run it through the same `--replace-text`/filter path the real sanitizer uses, and assert (a) the real literal is absent AND (b) its documented replacement IS present. If (b) is absent, the redaction silently broke and the gate should say so.
3. Be careful about the boundary: this test file may deliberately test the SANITIZER'S CONTRACT (that given dirty input, the pipeline produces clean output) rather than test a fixed string. If that is the intent, then the real bug is only that the expected replacement token is hardcoded as `REMOVED` in a way that can drift from what the script actually emits. Read enough to know which it is, and fix the actual bug rather than the symptom.
4. **PROVE IT RED-THEN-GREEN.** Specifically: show the repaired gate goes RED on a planted violation (a fixture that genuinely contains the unredacted address in the position the gate inspects) and GREEN on the clean case. A gate you have never seen go red is a pin nobody reads. Quote both outputs.
5. Check whether any OTHER test in the repo has the same `"REMOVED"`-shaped defect — a grep for `REMOVED` and for other assertions against redaction placeholders. If you find others, REPORT them; do not fix them (out of scope, one file).

## CONSTRAINTS (binding)

- You own `test/brain-publication-gate.test.ts` and NOTHING ELSE. One file.
- You must NOT edit `scripts/ci/make-public-repo.sh`, `scripts/ci/public-repo-paths.txt`, `test/credential-leak-gate.test.ts`, `.gitlab-ci.yml`, `package.json`, `README.md`, `src/**`, `capabilities/**`, `data/**`, `.gitignore`, or `.brain/**`. Another lane is editing the sanitizer scripts RIGHT NOW and your edits must not collide with it.
- Note: another lane has UNCOMMITTED changes in `scripts/ci/make-public-repo.sh`. Do not revert, stash, or touch it. Do not run `git checkout`, `git stash`, `git add`, or `git commit` — leave your work in the tree and report the file list. Other lanes share this worktree.
- **Do not weaken the assertion to make it green.** If the honest conclusion is that a check must be deleted because it tests nothing, say so and justify it; that is a legitimate outcome. But do not replace a real check with a weaker one.
- Every command bounded with `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- After every edit, run the file's own test so a syntax break is caught in one step, not at the end.

## DELIVER
1. What the assertion actually claimed before, quoted, and why `"REMOVED"` made it vacuous.
2. Whether the file's intent is "test the sanitizer's contract" or "assert a fixed string" — with the evidence you based that on.
3. The corrected assertion, and why it is strictly stronger (state the input that would make the OLD one pass and the NEW one fail — if you cannot name such an input, the new one is not stronger and you should say so).
4. Red-then-green proof, quoted.
5. Any other `REMOVED`-shaped defects found elsewhere, reported not fixed.
6. Commands + real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
