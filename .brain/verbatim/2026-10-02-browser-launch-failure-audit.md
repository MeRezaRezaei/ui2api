You are an L3 read-only audit lane in /home/me/Documents/projects/ui2api. You are CHILD LEVEL L3: your job is to answer ONE narrow question with evidence. You must NOT edit, create, or delete ANY file. You must NOT run git add/commit/push/checkout/stash/reset. You must NOT touch src/runtime/requirements.ts. Read-only investigation only, then report.

Every command you run MUST be bounded with `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure you must report.

## THE ONE QUESTION

In the directory /home/me/Documents/projects/ui2api, inventory every test under `test/` that can cause a BROWSER LAUNCH to be attempted, and for each one, report what happens when that launch FAILS (does it catch and skip? does it catch and assert-false? does it have no catch at all so the throw propagates and the test goes red?).

A "browser launch" means any code path that reaches one of these, directly or transitively:
- `launchBrowser()` / `spawnChromeAndConnect()` / `connectExistingChrome()` from `src/runtime/browser.ts`
- `chromium.launch(...)` or `chromium.connectOverCDP(...)` called anywhere reachable
- `new ChatDriver(...)` from `src/prompt/driver.ts` (check whether its CONSTRUCTOR launches, or whether only method calls like .ask()/.run() launch — this distinction matters enormously, so READ the constructor and report it precisely)
- `startPromptd(...)` from `src/prompt/http.ts` (check whether it eagerly creates a `ChatPool` that launches, or lazily — again read the code and be precise)
- any test that calls `analyse()` from `src/analyzer/explore.js`
- any capability runner invoked via a test that ends up at a launch

## METHOD

1. Start from a grep over `test/**` for the launch-triggering identifiers listed above.
2. For EACH hit, READ the surrounding test code and, where needed, READ the source of the function it calls, to determine: is the launch synchronous in a constructor / at import time / at first call? Does the test wrap it in try/catch? Does the catch skip, assert, or swallow?
3. Explicitly determine, for `test/prompt.test.ts`: does `new ChatDriver(...)` at lines 163, 188, 213 actually launch a browser at construction time, or is the browser launched only when a request method is awaited? Quote the constructor's body (or the relevant part) as evidence.
4. Explicitly determine, for `test/session-store.test.ts` lines ~181 and ~233: quote the try/catch/finally structure around `launchBrowser()` and state precisely whether there is a `catch`.
5. Explicitly determine, for `test/capability-allowlist.test.ts`, `test/recipe-field-truth.test.ts`, `test/pool-refusal-truth.test.ts`, `test/model-capability-truth.test.ts` (all call `startPromptd`): does the pool launch a browser at daemon-start time, or only on first request? Quote evidence.

Note: test files may set `UI2API_ATTACH_PORT`, `UI2API_CHROME`, `UI2API_SINGLE_PROCESS`, or other env before importing — an attach-mode test never launches at all, and that changes its answer. Check for env setup at the top of each file.

## DELIVER (this is your entire output — be precise, cite file:line)

A table with these columns:
- test file
- line(s)
- what launches the browser (identify which seam: ui2api `launchBrowser()` ladder vs a raw `chromium.launch()` vs a wigolo-daemon browser tier)
- WHEN it launches (import time / constructor / test body)
- what happens on launch failure (NO CATCH → red / catch-skips / catch-asserts / never-launches)
- your evidence (a short quoted snippet)

Then, after the table:
- A list of every launch site that has NO failure guard at all.
- A list of every launch site whose existing guard is on the WRONG SIDE of the seam (i.e. it checks something other than "can this browser launch").
- An explicit, honest list of anything you COULD NOT TRACE, with the reason.

Do not speculate. If you cannot determine something, say so in the "could not trace" list rather than guessing. Accuracy matters far more than completeness here — a confident wrong answer is worse than an admitted gap.
