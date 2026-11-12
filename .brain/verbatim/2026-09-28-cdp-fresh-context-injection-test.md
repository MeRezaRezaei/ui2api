You are CHILD LEVEL L2. You owe EXACTLY the measurement below, nothing else: no re-planning, no scope widening, no further agents. Repo /home/me/Documents/projects/ui2api, run TS with `npx tsx`.

ESTABLISHED BY MEASUREMENT (take as given, do not re-derive): the daemon in attach mode passes `defaultContext: this.attach` (src/prompt/pool.ts:459); the driver then sets `usingDefaultContext = this.defaultContext && this.browser.contexts().length > 0` (src/prompt/driver.ts:184) and skips the ENTIRE vault-injection block when true (src/prompt/driver.ts:214 `if (!usingDefaultContext) { ... }`). A CDP-attached browser DOES deliver `context.addInitScript` to pages (already measured: marker landed). `browser.close()` on a connectOverCDP connection does not kill Chrome.

THE QUESTION I NEED ANSWERED: if the fix is to stop using the attached browser's default context, CAN Playwright create a FRESH context on a browser obtained via `chromium.connectOverCDP("http://127.0.0.1:9222")` — and does session injection land in that fresh context (cookies + localStorage via addInitScript)?

MEASURE, with a script at /tmp/codeg-acp/1043498-9fa7238a/opencode/exp5-attach-newcontext.ts (temp dir, NOT the repo):
1. `connectOverCDP("http://127.0.0.1:9222")`, then `const ctx = await browser.newContext()` — does it succeed or throw? Paste the exact error if it throws.
2. If it succeeds: register a marker init script on that fresh context, open a page to a harmless origin (`https://example.com/`), read the marker back. Report the value or ABSENT.
3. Also add a cookie via `ctx.addCookies([{name:"UI2API_PROBE_COOKIE", value:"landed", domain:"example.com", path:"/"}])` BEFORE the page is created, and read it back from `page.evaluate(()=>document.cookie)` and from `context.cookies()`. Report both.
4. Report how many contexts the attached browser has after this (should still be small), and confirm the pre-existing 5 pages (claude/chatgpt/gemini/copilot/newtab) were NOT touched by your context.
5. Close ONLY the context and pages you created; detach without killing Chrome; verify `timeout 15 curl -s http://127.0.0.1:9222/json/version` still answers afterwards.

HARD RULES: wrap EVERY shell command in `timeout -k 5 <secs>` (180 for the script). READ-ONLY on the real vault and /opt/ui2api; temp dirs only. Do NOT log into any site or change site state. No git add/commit, no service restarts, no deploy.sh, nothing written under data/, no repo file modified, no test suite run.

REPORT BACK, terse and evidence-first: (a) did `newContext()` on a CDP-attached browser work — YES/NO with the exact error if NO; (b) did the init-script marker land in that fresh context (value or ABSENT); (c) did the injected cookie land (both read-backs); (d) were the 5 pre-existing pages untouched; (e) anything you could not measure and why.
