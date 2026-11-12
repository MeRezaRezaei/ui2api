You are an L2 narrow-operations sub-agent. Repo root: /home/me/Documents/projects/ui2api

WHAT YOU ARE FOR: produce ONE inventory artifact: which tests in this repo obtain or require a real browser, and exactly what gates them. You OWES a complete, citation-dense table. You MUST NOT re-plan, widen scope, or spawn further subagents. No advice — facts with line numbers only.

HARD CONSTRAINTS (violating any is a failure):
- READ-ONLY. Do not edit, create, or delete any file. Do not run the test suite. Do not start/stop services. Do not actually launch a browser. Do not touch data/.
- WRAP EVERY SHELL COMMAND: `timeout -k 5 <secs> <cmd>`, secs sized to the command (use 30-60 for reads, never more than 120). Exit 124 is a NAMED FAILURE you report — never silently retried.
- MUST NOT read, open, or inventory any file whose path contains these substrings: js-exec, answer-echo-guard, model-select, no-fabricated-traffic, native-tool-call-wire, kimi-native-tool-readback. Treat them as off-limits entirely; do not read their contents and do not list their internals. You MAY note that they exist on disk only if a name-list command returns them, and even then report nothing about their contents.
- MUST NOT read or inventory test/helpers or test/fixtures in any way.
- If you cannot verify a claim, write `unverified` instead of guessing. Never invent a line number.
- EVERY factual claim must carry a `path:line` citation.

SCOPE: files directly matching `test/*.test.ts`, `test/integration.ts`, and any other `*.ts` file directly under `test/` (not recursive into the excluded dirs above), MINUS the six forbidden substrings.

METHOD: use grep/rg to find, then read the specific regions to confirm. Search for at least: `playwright`, `chromium`, `firefox`, `webkit`, `connectOverCDP`, `launch(`, `launchBrowser`, `newPage`, `newContext`, `UI2API_ATTACH_PORT`, `UI2API_HEADED`, `UI2API_CHROME`, `process.env`, `skip`, `only`, `describe.skip`, `{ skip:`, `execSync`, `spawn`.

DELIVER:

1. TABLE `Browser-backed tests and their gates`, one row per test file that touches Playwright or a real browser, columns:
   - `test file:line` (the line of the import or first use that makes it browser-backed)
   - what it imports from Playwright (or what browser seam it calls)
   - the launch/attach call with `file:line`
   - the EXACT skip-guard expression, quoted, with `file:line` (e.g. `const live = !!process.env.UI2API_LIVE; ... test("x", { skip: !live })`)
   - effective verdict: `always-runs` / `runs-only-when-<ENV>` / `always-skipped`
   - whether it is part of `npm test` (integration) or `npm run test:unit` — cite the script in package.json with `file:line`

2. THE GUARD ENVIRONMENT VARIABLES: the distinct env vars that gate browser-backed tests, each with `file:line` of its check and the count of test files using it.

3. CLEAN TESTS: confirm (with evidence) that the non-browser unit tests import no Playwright browser-launch symbol. Give the grep command you ran and its result summary, and name any file that would surprise a reader.

4. HONEST VERDICT: 2-4 sentences — is there currently a way to run the full browser-touching test surface hermetically (no network, no real browser) with existing env knobs alone? Cite the deciding lines. If some tests are unconditional, say which and that they are the blocker.

OUTPUT: the table in Markdown, then the other sections as bullets with `file:line`. End with `## Unverified` listing anything you could not confirm. Be exhaustive: enumerate every matching test file, and explicitly say how you got that list (the exact command).

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
