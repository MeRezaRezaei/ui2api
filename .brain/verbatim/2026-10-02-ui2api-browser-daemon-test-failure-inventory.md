You are an L3 inventory agent working in /home/me/Documents/projects/ui2api (a TypeScript repo). Your ONE job is a READ-ONLY inventory. Do not edit, write, or create any file. Do not run git add/commit/push/checkout/stash/reset.

GOAL: produce a complete inventory of every test under `test/` (NOT `test/integration.ts`, which another lane owns) that depends on a real BROWSER or a real DAEMON, and for each one record exactly what it does when the browser cannot launch.

WHAT COUNTS AS BROWSER/DAEMON-DEPENDENT:
- imports `playwright` (chromium/firefox/webkit) or `@playwright/test`
- imports from `src/runtime/browser.ts` (e.g. `launchBrowser`, `launch`)
- imports `src/runtime/chrome-daemon.ts` (e.g. `startChromeDaemon`, `chromeDaemonStatus`, `resolveAttachPort`)
- imports `src/runtime/wigolo.ts` or `src/plugin/wigolo-context.ts`
- spawns the real chrome/chromium binary, or attaches to a CDP endpoint
- launches a real HTTP daemon (promptd / hub server / wigolo daemon) and talks to it
- any test file whose name suggests browser/daemon: browser*, chrome*, wigolo*, daemon*, posture*, headless*, session*, live*, prompt*, pool*, http-daemon*

HOW TO SEARCH (use grep/glob tools, and read the files):
- `grep -l playwright test/` , `grep -rn "from \"playwright\"" test/`, `grep -rn "launchBrowser" test/`, `grep -rn "chrome-daemon" test/`, `grep -rn "wigolo" test/`, `grep -rn "chromium.launch" test/`
- Also grep for the SKIP MECHANISMS so you know each file's behaviour:
  - `grep -rn "t.skip" test/`, `grep -rn "it.skip" test/`, `grep -rn "describe.skip" test/`
  - `grep -rn "{ skip" test/` and `grep -rn "skip:" test/`
  - `grep -rn "maybe(" test/` and any helper named like `maybeBrowser`, `maybeDaemon`, `hasBrowser`, `browserAvailable`, `daemonAvailable`, `canLaunch`
  - `grep -rn "process.env.UI2API_HEADLESS\|UI2API_ATTACH_PORT\|UI2API_CHROME" test/`
- Note: helpers may live in `test/helpers/` — LIST that directory and read each helper, because the skip logic is very likely centralised there. Report the helper file path and its exact skip predicate.

FOR EACH browser/daemon-dependent test file, REPORT:
1. exact path
2. how it acquires a browser/daemon (which import / helper / spawn)
3. its behaviour when the browser CANNOT launch — classify as EXACTLY ONE of:
   - `SKIP`  — calls t.skip/it.skip with a reason (quote the reason string and line number)
   - `COND`  — conditionally registers or silently returns (quote the predicate and line)
   - `PASS`  — passes vacuously: catches the launch error and the test still passes (quote the catch and line)
   - `FAIL`  — lets the error propagate / dies INSIDE the test (quote why; this is the important one)
   - `NONE`  — no guard at all, unconditionally launches
4. For `FAIL` and `NONE` files: what the observed failure would look like (one line).
5. Whether the file is listed in `package.json`'s `test:unit` script (check: read package.json, the `test:unit` line is long — use `grep -o` or node to check membership, e.g. `node -e "const p=require('./package.json');console.log(p.scripts['test:unit'].includes('<file>'))"`). Report TRUE/FALSE — this matters because a file NOT in test:unit is effectively dead weight.

`test/wigolo-engine.test.ts` is named explicitly in the brief — read it in full and report its exact mechanism (it reportedly uses something called `maybe()`, and reportedly the daemon DID start so it did not skip, and the browser died INSIDE the test). Confirm or refute that precisely with line numbers.

OUTPUT FORMAT: a markdown table (path | mechanism | classification | evidence line | in test:unit?) followed by a short prose section for the `FAIL`/`NONE` files explaining what a real failure looks like, then a section on any shared helper that centralises the skip logic. Be precise with line numbers and quote the code. Do not speculate — if you cannot tell, say UNKNOWN and say why. Keep it under 400 lines.
