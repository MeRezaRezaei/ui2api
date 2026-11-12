READ-ONLY investigation in the repo /home/me/Documents/projects/ui2api. Do NOT edit, commit, or write ANY file. Do NOT run the test suite, restart services, launch a real browser, or write to data/. Wrap every shell command in `timeout -k 5 <secs> <cmd>` (use 30-60s for reads; never exceed 120s).

YOU ARE LEVEL L1. You own exactly ONE goal: map how this repo's tests obtain a browser, and determine what a HERMETIC (no-network, no-real-browser) model-answers test would have to use. You must NOT read the six files js-exec/answer-echo-guard/model-select/no-fabricated-traffic/native-tool-call-wire/kimi-native-tool-readback (another agent owns those) and must NOT inventory test/helpers or test/fixtures (another agent owns those). You MAY nest further subagents (children are L2) but only for genuinely parallel work; never spawn a child to do your own work.

PART 1 — THE BROWSER SEAM. Read /home/me/Documents/projects/ui2api/src/runtime/browser.ts and answer:
 a) Quote the full signature + body of `launchBrowser` (file:line). What does it return? Does it ever return a non-real Browser, or is there ANY injection point (a parameter, an env var, a module-level seam) that lets a caller substitute a fake?
 b) Is there any env var that redirects the launch to a fake / no-op? Search for how UI2API_ATTACH_PORT, UI2API_CHROME_PATH, UI2API_CHROME, UI2API_ATTACH_MAX_BYTES etc. are read, and state whether any of them could avoid a real browser.
 c) Does the repo have a Playwright dependency in package.json? Quote the version and quote the devDependencies. Does node_modules/playwright exist on this box? (Just check existence with a bounded `ls`, do not run a browser.)

PART 2 — THE CHATDRIVER SEAM. Read /home/me/Documents/projects/ui2api/src/prompt/driver.ts and answer:
 a) The `ChatDriver` class takes `ChatDriverOptions` with an optional `browser?: Browser` field (around line 97-110). Quote the whole interface and the constructor (around line 141-155) with file:line.
 b) CRITICAL: if a caller passes `options.browser`, does the driver EVER call `launchBrowser`? Quote the exact guard at ~line 200-205 (`if (!this.browser) { this.browser = await launchBrowser(3, ...) }`) with file:line. Confirm whether passing a browser fully avoids launchBrowser.
 c) Given a fake `browser` object is injected, enumerate EXACTLY which Playwright `Browser` members the driver touches, and which `Page` members it touches on the answer path. Grep for `this.page!.` and `this.browser.` and `page.` usages. List the specific methods: e.g. isConnected, contexts, newContext, close, newPage, goto, evaluate, locator, waitForFunction, content/textContent, etc. Be thorough and exhaustive — this list IS the answer to "what would a fake have to implement".
 d) Does the driver require the injected browser to be a REAL playwright Browser at runtime (duck-typing or instanceof)? Look for `instanceof` checks in driver.ts and in src/runtime/browser.ts.

PART 3 — EXISTING BROWSER-BACKED TESTS. Find the tests that DO launch a real browser / hit real sites, and document their gating. Candidates: test/registry.test.ts, test/account-surface.test.ts, test/prod-live-chat-surface.test.ts, test/prod-live-chat-surface-probe.test.ts, test/browser.test.ts, test/runtime-launch-seam.test.ts, test/capability-dispatch.test.ts, test/integration.ts.
 a) List every test file that imports playwright or launches a browser. (grep -rln "playwright\|chromium.launch\|launchBrowser" test/)
 b) For each, quote its SKIP/GUARD condition verbatim with file:line — the `t.skip(...)` / `describe.skip` / env-var gate / conditional `if (!process.env.X) return` that stops it from launching in a clean CI checkout. Look specifically for the `UI2API_REGISTRY_LIVE=1` idiom, `data/` gitignore skips, and any `UI2API_*` opt-in.
 c) Confirm from package.json / .gitlab-ci.yml / .github/workflows/ci.yml whether CI installs Playwright browsers (look for `npx playwright install` or `playwright install --with-deps`). Quote the line + file:line.

PART 4 — THE VERDICT INPUT. Based on Parts 1-3, state: to write a HERMETIC test/test/model-actually-answers.test.ts that asserts a ChatDriver model actually produces an answer, with NO network and NO real browser, what EXACTLY would the test have to inject, and what is currently MISSING to make that possible? Be concrete and cite file:line.

DELIVERABLE (markdown, final message), with file:line on every claim:
## 1. launchBrowser
## 2. ChatDriver injection seam
## 3. Exhaustive fake-Browser/Page surface required
## 4. Browser-backed tests and their gates (table)
## 5. CI playwright install
## 6. What is missing for hermetic feasibility

If you cannot verify something, say "unverified" rather than guessing.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
