Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents are working in this same shared tree — do NOT switch branches, do NOT stash, and do NOT touch files other than the one test file you name in your report.

## THE OPEN ITEM, quoted verbatim from the project's own goal log (`.brain/verbatim-goals.md`, ROUND N+92 and ROUND N+91, "STILL OPEN"):

> `test/acp-call-tool` has ONE pre-existing browser-launch flake, proven identical at baseline

That "proven identical at baseline" claim was made in a prior session and has never been independently re-verified. Your job is to RE-VERIFY it empirically, then fix it properly if it is a real defect.

## Context

- This project drives a REAL browser through the user's own logged-in session; tests that launch Chrome are inherently environment-sensitive.
- GitLab CI runs the full suite in the `verify` job. CI is ground truth for whole-tree claims. Do NOT run the full suite locally — it is expensive and CI's lane.
- The machine is SHARED and often under heavy foreign load (other projects' phpunit processes). An infrastructure error (`EAGAIN`, `fork: retry: Resource temporarily unavailable`, a playwright browser download) is NOT a verdict about the code.

## YOUR TASK

1. Read the test file `test/acp-call-tool*.ts` (find the exact name) and determine precisely what it does: does it launch a real browser, or is it supposed to be hermetic via an injected/mock seam?
2. Classify the flake: TEST DEFECT (a unit test that should never launch a browser) or ENVIRONMENT PRECONDITION (a genuine browser launch needing a display, a downloaded browser binary, or a writable profile dir). Give `file:line` evidence for your classification.
3. **Re-verify the "identical at baseline" claim EMPIRICALLY.** Establish a real rate, not a single sample:
   - Run the test file at least 5 times in the current tree, recording each result and the exact error text.
   - Run the SAME test file at least 5 times at a pre-work commit, WITHOUT disturbing the shared tree: use `git worktree add /tmp/akb-baseline <sha>` (safe, does not touch this tree), choosing a commit BEFORE the recent work — `a40e849` ("GOAL 133+134") is a good candidate. Run inside the worktree. Remove the worktree afterwards.
   - If you cannot reproduce any failure, say so plainly and report the run counts. **Do NOT fabricate a flake** — a claimed-but-unreproducible flake is worse than an unreported one, and this repo's own standard is evidence before assertion.
4. **If (and only if) it is a real test defect, fix it in the hermetic direction**, consistent with this repo's conventions:
   - Never fabricate a result. A mocked browser must still assert the REAL contract (e.g. that a refusal or error is reported honestly) rather than asserting a fabricated `ok:true`. This repo's core red line is no fabricated traffic/results.
   - Match the existing injection idiom. See `src/runtime/requirements.ts` (the deps-injection pattern) and `launchBrowser()` in `src/runtime/browser.ts` — the bench rule is that EVERY browser launch goes through `launchBrowser()`.
   - Put any new/kept pin inside a real top-level `test(...)`; never put assertions in a bare `describe` body.
5. Verify: 5 consecutive runs of the affected file, plus `npx tsc --noEmit`. Report every run's result.

## CONSTRAINTS
- Do NOT weaken an assertion to make a flaky test pass.
- Do NOT add a blanket `skip` / `.skip` / `t.skip` — in this project a skipped pin is a deleted pin. If you cannot make it both hermetic AND still asserting, report that as a blocker rather than papering over it.
- Never claim a live verification you did not perform.
- Do not run the full suite. Do not start or stop any Chrome daemon. Do not switch the branch of the main tree.

## REPORT BACK
- What the test actually does (`file:line`) and whether the flake is a test defect or an environment precondition.
- The MEASURED rate: N runs at HEAD, M runs at the baseline commit (say which sha), with the exact error text for each failure and the exact pass/fail count for each run.
- If fixed: the diff, proof the pin still bites (mutation), and 5 consecutive green runs.
- If not fixed: the precise named blocker and what CI would need.
Be brutally honest.
