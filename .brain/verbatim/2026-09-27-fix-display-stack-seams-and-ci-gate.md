Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test suites, run with npx tsx). Work ONLY in test/requirements.test.ts (and, ONLY if strictly needed, src/runtime/requirements.ts). Do not touch any other test file. Do not commit.

## THE BUG (measured, not guessed)

GitLab CI pipeline 199 on commit 61ab1e1 FAILED with 3 failures, ALL in test/requirements.test.ts:
  1. "checkRequirements: four-verdict world" — actual {ready:0, working:0, on-hold:4, not-ready:1} vs expected {ready:2, working:1, on-hold:0, not-ready:2}
  2. "GOAL 42: scoped report (doctor <site>) ..." — actual {ready:0, working:0, on-hold:3} vs expected {ready:1, working:1, not-ready:1}
  3. "GOAL 42: scoping to a non-ready site keeps the not-ready verdict" — actual 'on-hold' vs expected 'not-ready'

Cause: the `display-stack` check in src/runtime/requirements.ts:400-427 reads THREE seams, and the test fixture `makeDeps` (test/requirements.test.ts:59-95) injects only ONE of them:
  - `hasBinary` — INJECTED (line 91) ✅
  - `displayUsable` — INJECTED (line 92) ✅
  - `missingSharedLibraries` (requirements.ts:410) — NOT INJECTED ❌ → falls through to the REAL `ldconfig -p` host probe
  - `fontCount` (requirements.ts:411) — NOT INJECTED ❌ → falls through to the REAL `fc-list` host probe

The operator's box has fonts (933) and the libs, so display-stack passes locally. A bare CI runner has no fonts and possibly no libs, so display-stack FAILS there, which is exactly `on-hold: 4`.

Why nobody caught it: `RequirementsDeps` declares `missingSharedLibraries` and `fontCount` as REQUIRED (src/runtime/requirements.ts:160-161), but the CODE still guards them with `?? defaultMissingSharedLibraries` / `?? defaultFontCount`. And tsconfig.json EXCLUDES `test` from typechecking (`"exclude": ["node_modules","dist","test"]`), so `makeDeps` returning an object that omits two required fields is a RUNTIME hole with ZERO type error. `npx tsc --noEmit` passes (it only checks src/).

This is the same disease GOAL 146 just fixed for hasBinary/displayUsable — it injected 2 of the 4 seams in that block and missed the other 2.

## YOUR TASK

1. In test/requirements.test.ts, inject the two missing seams into `makeDeps` with a comment in the same voice as the existing GOAL 138/146 comment:
   - `missingSharedLibraries: () => []` (all libs present)
   - `fontCount: () => 933` (the number the operator's box actually reports; any >0 works)
2. PROVE the fix is real, not cosmetic. Add a top-level `test(...)` (NEVER assertions inside a bare `describe` body — the repo's own rule, see AGENTS.md) that demonstrates falsifiability: force the two seams to the failing values and assert the display-stack check then reports `fail` with its named reason, proving the check reads the seam rather than the host. Also add a mutation proof that with the seams failing, `checkRequirements`'s summary changes shape (on-hold appears) — i.e. the same shape CI saw.
3. ADD A DURABLE GATE so this can never recur silently. Because tsconfig excludes test/, add a test that reflectively compares the set of keys in a complete deps object exported by src/runtime/requirements.ts (there is a `defaultDeps`-style object around line 728 — verify its exact name) against the keys `makeDeps` provides, and fails LOUD naming any seam the fixture forgot. A seam nobody injects is not a seam. Make sure the gate itself is falsifiable — prove it fails when a key is removed.
4. Verify:
   - `npx tsx --test test/requirements.test.ts` → all pass, and print the real `# tests` / `# pass` / `# fail` counts in your report.
   - `npx tsc --noEmit` → clean (exit 0).
   - PROVE the CI reproduction: temporarily comment out your two injected lines, re-run, and confirm you get CI's exact diffs (on-hold:4, ready:0 in test 1; on-hold:3 in test 2; 'on-hold' vs 'not-ready' in test 3). Then restore. Report the exact before/after numbers.

## CONSTRAINTS
- Do NOT weaken any assertion to make it pass. The expected verdicts {ready:2, working:1, on-hold:0, not-ready:2} are the TRUTH for a world where all seams pass — keep them.
- Do NOT edit src/ to make the checks pass. The checks are honest about the runner; the TEST was lying by reading a real host.
- No comments explaining nothing; match the surrounding comment style (the file explains WHY in prose).

## REPORT BACK
The exact test counts before and after your fix, the CI-reproduction evidence (the three diffs), the name of the new durable gate, and confirmation `tsc --noEmit` was clean. Be specific and quote real command output.
