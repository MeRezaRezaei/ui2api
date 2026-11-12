Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. You may edit ONLY the test file(s) you name in your report, and only if you prove a real defect. Prefer diagnosis over a cosmetic "fix".

## THE OPEN ITEM, verbatim from the project's own goal log (.brain/verbatim-goals.md, ROUND N+92 and ROUND N+91, "STILL OPEN"):

> `test/acp-call-tool` has ONE pre-existing browser-launch flake, proven identical at baseline

The claim "proven identical at baseline" was made in a previous session. Your job is to INDEPENDENTLY re-verify that claim and then, if it is a real flake, fix it properly.

## Context

- This project drives a REAL browser through the user's own session; a test that launches Chrome is inherently environment-sensitive.
- GitLab CI runs the full suite (the `verify` job). CI is green/red ground truth — do not run the full suite locally, it is expensive and CI's lane.
- The box is SHARED and often under foreign load (other projects' phpunit etc). An infrastructure error (`EAGAIN`, `fork: retry: Resource temporarily unavailable`, playwright browser download) is NOT a verdict about the code.

## YOUR TASK

1. Read `test/acp-call-tool*.ts` (find the exact filename) and understand precisely what it does: does it launch a real browser, or is it supposed to be hermetic with an injected/mock seam?
2. Determine whether the flake is a TEST defect (a unit test that should never launch a browser) or an INFRASTRUCTURE/environment condition (a genuine browser launch that needs a display / a downloaded browser binary / a writable profile dir). State which, with file:line evidence.
3. Re-verify the "identical at baseline" claim EMPIRICALLY: check out the commit BEFORE the recent work (e.g. `git stash` your own work, or use `git worktree add /tmp/akb a40e849` — a worktree is safer and does NOT disturb the shared tree; do not switch branches in the main tree) and run that same test file there. Run it at least 3 times in the current tree and at least 3 times at that baseline commit, so you have a real frequency, not a single sample. Record each run's pass/fail and the exact error text.
   - If you cannot reproduce any failure, say so plainly and report the run counts. Do not fabricate a flake.
   - If the failure is environment-only, name the exact environment precondition that is missing and how CI differs.
4. IF (and only if) the flake is a real test defect, fix it in the hermetic direction consistent with this repo's own conventions:
   - Never fabricate a result. A test that mocks a browser must still assert the real contract (e.g. that an error is reported honestly) rather than asserting a fabricated `ok:true`.
   - Match the repo's existing injection idiom (look at how `src/runtime/requirements.ts` deps and `launchBrowser()` in `src/runtime/browser.ts` are structured; the bench rule is that EVERY browser launch goes through `launchBrowser()`).
   - Add/keep the pin inside a real top-level `test(...)`; never put assertions in a bare `describe` body.
5. Verify: run the affected test file 5 times in a row and report every result, plus `npx tsc --noEmit`.

## CONSTRAINTS
- Do NOT weaken an assertion to make a flaky test pass. Do NOT add a blanket skip / `.skip` / `t.skip` — a skipped pin is a deleted pin in this project. If you cannot make it both hermetic AND still asserting, report that as a blocker rather than papering over it.
- Never claim a live verification you did not perform.
- Do not run the full test suite. Do not start or stop any Chrome daemon. Do not modify the main working tree's branch.

## REPORT BACK
- What the test actually does (file:line), and whether the flake is a test defect or an environment precondition.
- The measured frequency: N runs at HEAD, M runs at baseline commit a40e849 (or whichever pre-work commit you chose, and say which), with the exact error text for each failure.
- If you fixed it: the diff, the mutation/proof that the pin still bites, and 5 consecutive green runs.
- If you did not fix it: the precise named blocker and what CI would need.
Be brutally honest — a fabricated flake is worse than an unreported one.
