You are an L2 narrow-operations sub-agent. Repo root: /home/me/Documents/projects/ui2api

WHAT YOU ARE FOR: produce ONE analysis artifact: how this repo's CI obtains a Playwright browser, and what the dependency graph actually declares. You OWES a complete, citation-dense, honest report. You MUST NOT re-plan, widen scope, or spawn further subagents. No advice — facts with line numbers only.

HARD CONSTRAINTS (violating any is a failure):
- READ-ONLY. Do not edit, create, or delete any file. Do not run the test suite. Do not install anything. Do not run `npm install`/`npm ci`/`npx playwright install`. Do not start/stop services. Do not launch a browser. Do not touch data/.
- WRAP EVERY SHELL COMMAND: `timeout -k 5 <secs> <cmd>`, secs sized to the command (use 30-60 for reads, never more than 120). Exit 124 is a NAMED FAILURE you report — never silently retried.
- NEVER read any file whose path contains these substrings: js-exec, answer-echo-guard, model-select, no-fabricated-traffic, native-tool-call-wire, kimi-native-tool-readback. Never inventory test/helpers or test/fixtures.
- `node -e` is allowed ONLY for read-only JSON parsing, and only inside a `timeout` wrapper.
- If you cannot verify a claim, write `unverified` instead of guessing. Never invent a line number.
- EVERY factual claim must carry a `path:line` citation, with the actual lines quoted.

FILES TO ANALYZE (read these):
- /home/me/Documents/projects/ui2api/package.json (63 lines)
- /home/me/Documents/projects/ui2api/.gitlab-ci.yml
- /home/me/Documents/projects/ui2api/.github/workflows/ci.yml
- any other CI/workflow file present at the repo root or under .github/workflows/ (list them with a command and cite the names)
- package-lock.json — ONLY to report how the `playwright` / `playwright-core` / `@playwright/test` entries resolve (name, version, resolved URL). Cite lines. Do not dump the whole file.

ALREADY ESTABLISHED (do not re-derive, but do confirm and cite): package.json has a Playwright reference at line 28 (scripts), `"dependencies"` at line 52, a dependency entry at line 55 reading `"playwright": "^1.40.0"`, and `"devDependencies"` at line 58.

DELIVER:

1. DEPENDENCY FACTS: for each of `playwright`, `playwright-core`, `@playwright/test` — is it declared in dependencies, devDependencies, or absent? Exact version string and `file:line`. Is any of them a transitive-only dep (not declared anywhere in package.json)?

2. RESOLVED VERSION: the exact version the lockfile pins for playwright and playwright-core, with `file:line`, and whether it satisfies the `^1.40.0` range.

3. CI LANES: enumerate every CI lane/stage/job you can find (GitLab jobs from .gitlab-ci.yml; GitHub jobs from each workflow file). For EACH lane report as a table with `file:line`: lane/job name, the install command(s) verbatim, whether any `npx playwright install` / `playwright install` / `playwright install --with-deps` / `PLAYWRIGHT_BROWSERS_PATH` / cache of `~/.cache/ms-playwright` / `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` appears (quote it, with `file:line`, or say ABSENT for that lane), the test command it runs, and its timeout.

4. THE GAP: state explicitly, per lane, whether a browser binary would be present after that lane's install steps given ONLY what the lane does. Quote the deciding lines. If a lane has no browser install step at all, say `NO BROWSER INSTALL STEP` for it — that is the single most important finding, do not soften it.

5. LOCAL ENV EVIDENCE (read-only, no execution of the browser): report what you can determine about whether a browser is currently installed on this machine WITHOUT launching anything — e.g. whether `~/.cache/ms-playwright` exists and what directories it contains (a plain `ls` is fine, cite it as a command not a file:line, and label it clearly as machine state, not repo state). Also report whether `node_modules/.bin/playwright` exists and what `node_modules/playwright/package.json` declares as its version. Label these clearly as machine state, not CI evidence.

6. HONEST VERDICT: 3-5 sentences — based ONLY on the CI files, would a fresh CI runner have a usable Playwright browser binary for the test commands CI runs? Cite the deciding lines. State `unverified` if the answer cannot be settled from the files alone.

OUTPUT: tables in Markdown, sections as bullets with `file:line`, quoted lines included. End with `## Unverified`. Prioritize item 4 — the per-lane browser-install gap.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
