Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents are working in the same tree concurrently — stay strictly inside the files named in this brief. If you need a file another agent holds, report instead of editing.

## BACKGROUND

GitLab CI went red because a test fixture silently probed the REAL host instead of an injected seam: `src/runtime/requirements.ts:410-411` falls back to `deps.missingSharedLibraries ?? default…` and `deps.fontCount ?? default…`, and the test fixture `makeDeps()` in `test/requirements.test.ts` omitted both, so the real `ldconfig -p` / `fc-list` ran. It passed on the author's machine and failed on a bare CI runner.

Commit 351d042 fixed the immediate symptom: `makeDeps` now injects both seams, and a new gate at `test/requirements.test.ts:738-747` (`deps-seam-coverage`) asserts the fixture supplies every key that `defaultRequirementsDeps(...)` declares.

**That new gate has a real hole, and you are closing it.** It builds its required-set from `Object.keys(defaultRequirementsDeps(...))` PLUS a hand-typed list `INLINE_FALLBACK_SEAMS = ["chromeOwner"]` (`test/requirements.test.ts:737`). So a NEW inline `deps.x ?? defaultX` seam — exactly the shape that caused this whole incident, and the shape in which GOAL 146 shipped a half-fix — would be **invisible** to the gate. A hand-typed list guarding a machine-derived one is the same rot the repo already fixed once in `doc-numbers-truth.test.ts`.

## YOUR TASK

### Part 1 — make the seam gate DERIVE its inline-fallback set from the source, not a hand-list
- In `test/requirements.test.ts`, replace/augment the hand-typed `INLINE_FALLBACK_SEAMS` with a set DERIVED by reading `src/runtime/requirements.ts` and extracting every `deps.<field> ?? default…` / `deps.<field> || default…` occurrence. Assert that set is a SUBSET of the keys `makeDeps()` provides (and that the union with `defaultRequirementsDeps`' keys covers it).
- This must be robust to formatting (the repo formats with Prettier; line breaks inside the expression must not break the extraction). Use a tolerant regex over the file text, and make the extraction itself a small named helper so it is readable.
- Keep the existing gate and its falsifiability test working; do not delete them.
- PROVE the new derivation bites, by MUTATION: temporarily add a fake inline seam to `src/runtime/requirements.ts` (e.g. an unused `deps.fakeSeam ?? defaultFake` reference) or otherwise perturb the source, show the gate goes RED naming `fakeSeam`, then REVERT the source completely. Capture the real red output. A gate that has never been seen red is not a gate.

### Part 2 — close the "test file exists but no script runs it" gap (the GOAL 145 regression)
- `test/doc-numbers-truth.test.ts:41-44` computes its test-file count by regexing the `package.json` `test:unit` script STRING, never `readdir`-ing `test/`. So a test file on disk that is missing from `test:unit` — the exact regression GOAL 145 fixed — is invisible to the very gate that appears to protect against it. The count is self-referential on that axis.
- Fix it so the gate ALSO compares the real set of `test/*.test.ts` on disk against the set named in `test:unit` and fails LOUD naming any file no script runs.
- Keep the existing assertions intact; you are ADDING coverage, not replacing it. Derive from disk (`readdirSync`) as the source of truth, matching the idiom already used at `doc-numbers-truth.test.ts:46-52` for packages.
- PROVE it by MUTATION: temporarily add a `test/zzz-not-in-suite.test.ts` scratch file, show the gate goes RED naming it, then DELETE the scratch file. Capture the real red output.

### Part 3 — verify
- Run `npx tsx --test --test-timeout=120000 test/requirements.test.ts` and `npx tsx --test --test-timeout=120000 test/doc-numbers-truth.test.ts`; report the REAL `tests`/`pass`/`fail` counts printed by the run for each.
- Run `npx tsc --noEmit`; report clean or not.
- Also run the repo's verbatim gates if they are cheap (`npm run check:verbatim`) and report.

## CONSTRAINTS
- Do NOT weaken or delete any existing assertion to get green.
- Do NOT hardcode a list of seam names anywhere — the whole point of Part 1 is that the list must come from the code, or it will rot exactly like the doc-number pins this repo already had to fix.
- Put every new/edited pin inside a real top-level `test(...)`. This repo's rule: a pin nobody counts is a pin nobody reads — NEVER put assertions in a bare `describe` body.
- No new dependencies.
- Do NOT run the full test suite; the full suite is CI's lane.

## REPORT BACK
- Part 1: the derivation approach, the diff, and the real red output from the mutation proving it bites (and confirmation the source was reverted — show `git diff src/` is empty).
- Part 2: the diff and the real red output from the mutation proving it bites (and confirmation the scratch file was deleted — show `git status --short`).
- Part 3: real test counts per file + tsc + verbatim gate results.
- Anything you found that contradicts the brief — say so plainly.
