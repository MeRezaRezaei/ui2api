Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). GitLab CI (job 374, pipeline 199) is RED on the current HEAD 61ab1e1 with 3 failures, ALL in test/requirements.test.ts, all the same shape:

  test/requirements.test.ts:598 "checkRequirements: four-verdict world" — actual {ready:0, working:0, on-hold:4, not-ready:1} vs expected {ready:2, working:1, on-hold:0, not-ready:2}
  test/requirements.test.ts:693 "GOAL 42: scoped report (doctor <site>)" — actual {ready:0,working:0,on-hold:3,not-ready:0} vs expected {ready:1,working:1,on-hold:0,not-ready:1}
  test/requirements.test.ts:725 "GOAL 42: scoping to a non-ready site" — actual 'on-hold' vs expected 'not-ready'

ROOT CAUSE (already diagnosed, verify it yourself then fix it):
src/runtime/requirements.ts:410-411 does
  const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);
  const fonts       = (deps.fontCount ?? defaultFontCount)();
The test fixture makeDeps() in test/requirements.test.ts (line 59) does NOT inject `missingSharedLibraries` or `fontCount`, so those two fall through to the REAL host probes (`ldconfig -p` and `fc-list`). On the operator's machine the desktop stack is installed (933 fonts, all libs) so display-stack passes; on a bare CI runner it does not, so display-stack FAILS and every package depending on it flips to `on-hold`. That is exactly the `on-hold: 4` CI reports.

The previous commit (61ab1e1, "GOAL 146") fixed this SAME disease for the two sibling seams `hasBinary` and `displayUsable` in that very same block, but injected only 2 of the 4 seams. Note the compile-time blindness: `missingSharedLibraries` and `fontCount` are declared REQUIRED (src/runtime/requirements.ts:160-161) yet makeDeps omits them, and tsconfig.json EXCLUDES "test" from typechecking (`"exclude": ["node_modules","dist","test"]`), so `npx tsc --noEmit` cannot catch the hole.

YOUR TASK — edit ONLY these files: `test/requirements.test.ts` (and you may ADD a new test file under test/ if that is cleaner; nothing else in src/ unless you find a genuine bug, in which case report it instead of guessing).
1. In makeDeps() inject `missingSharedLibraries: () => []` and `fontCount: () => 933` (any clearly-healthy values) with a short comment in the SAME voice as the existing GOAL 138/146 comment block: these are INJECTED seams, the fixture must decide, not the host; not injecting them made the display-stack check read the real `ldconfig`/`fc-list`.
2. PROVE the fix is falsifiable and actually addresses the CI failure — do not just assert green. Reproduce the CI condition locally and show the exact CI diff appears and disappears. Concretely: temporarily comment out your two injected lines, run the three named tests, and capture the failure output showing `on-hold: 4` / `on-hold: 3`; then restore them and show all of test/requirements.test.ts green. Keep a record of both outputs in your report.
3. ADD A PERMANENT PIN so this can never recur silently, because "a seam nobody injects is not a seam" is the actual lesson. A pin must FAIL if a required field of RequirementsDeps is missing from makeDeps — e.g. a top-level `test(...)` (never a bare describe body — the repo's convention is that a pin nobody counts is a pin nobody reads) that reflects over the runtime-derivable seam names and asserts makeDeps supplies all of them. Derive the list from the code, do not hardcode a stale list, or the pin will rot exactly like the docs-number pins this repo already had to fix. Assert it inside a real `test(...)`.
4. Verify: run the whole `test/requirements.test.ts` file and report the real pass/fail counts (run: `npx tsx --test --test-timeout=120000 test/requirements.test.ts`). Also run `npx tsc --noEmit` and report clean/not.

CONSTRAINTS: Do NOT commit. Do NOT edit src/runtime/requirements.ts unless you find a real bug (report it first in your answer). Do NOT weaken any existing assertion to make things pass. Do NOT run the FULL test suite — it is CI's lane and is expensive; stay scoped to this file. The box is shared and may have foreign load; an infrastructure error is not a verdict, re-run once if you see EAGAIN/fork failures.

REPORT BACK: (a) the confirmed root cause with file:line evidence, (b) exactly what you changed, (c) the falsification evidence — the failing output WITH the injection removed and the passing output with it restored, both with real counts, (d) the tsc result, (e) the new pin's name and what it would catch. Be honest if anything does not reproduce.
