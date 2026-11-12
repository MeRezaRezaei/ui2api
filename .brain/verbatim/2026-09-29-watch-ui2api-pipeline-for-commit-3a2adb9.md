You are an L2 agent. Your ENTIRE job is to watch ONE GitLab CI pipeline and report its result. You do not fix anything. You do not touch any file. You do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do exactly this one thing, then report.

=== YOUR TASK: watch the pipeline for commit 3a2adb9 ===

- GitLab, host `gitlab.pubg-sell.ir`, project `MeRezaRezaei/ui2api`, branch `main`, commit `3a2adb9` ("the last CI failure: a test that died with a TypeError instead of naming what changed"). Just pushed.
- **Every command MUST be prefixed with `export GITLAB_HOST=gitlab.pubg-sell.ir`**. Without it glab reads origin's fetch URL (GitHub) and falsely reports "no GitLab remotes found". **`glab ci status` is unreliable — use `glab api` directly.**
- Find the id via `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=5"`, choosing the pipeline whose `sha` starts with `3a2adb9`.
- **HISTORY FOR CONTEXT, do not report on these:** 551 hung 26 min (killed, no totals); 561 failed in 4m53s with 23 assertion failures and no totals; 569 failed with 1 failure and DID print totals — `1844 tests, 109 suites, 1826 pass, 1 fail, 17 skipped, 0 cancelled, 151127ms`. That single failure was `test/codefor-prose-table.test.ts`, and this commit fixes it.
- Jobs: `build`, `verify`, `deploy`.

THE WAITING RULE (this repo's standing rule, overrides any "never sleep" guidance):
- WAIT = a bounded sleep FOLLOWED BY A REAL RECHECK: `timeout -k 5 90 sleep 60 && <recheck>`. The recheck re-queries the pipeline and reads `status`.
- FORBIDDEN: one indefinite blocking wait, giving up, reporting a pending item as done, re-reading nothing while claiming progress.
- Check JOBS: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/<id>/jobs"`.
- `verify` took 151s last time, so expect roughly 2.5–5 minutes. If the log goes SILENT for more than ~5 minutes, say so explicitly as a possible hang.
- **An id proves a job was CREATED, not that it passed.** Confirm a runner was attached — the jobs API includes `runner`. If `runner` is null for every job, say `CI channel unproven`.
- **THE `deploy` JOB IS A FIRST-CLASS RESULT, NOT A FOOTNOTE.** It deploys to `/opt/ui2api` and restarts `ui2api-api.service`. The currently-running daemon is WEDGED: 4 of 4 pool workers busy on copilot with `busyMs` around 4.8 hours, and `GET /health` answers `ok:true` while answering nothing. If `deploy` runs, that process is replaced by a build containing the GOAL 156/157 fixes. Report its status explicitly, and if its log shows a health re-check, quote that line.
- If the pipeline SUCCEEDS, `deploy` should then run. **After a successful deploy, wait a further ~60–90s (bounded sleep + real recheck) and report the post-deploy state of the live service**, because that is the whole point of the last two goals: `export GITLAB_HOST=gitlab.pubg-sell.ir` is irrelevant here, so use plain `curl`:
  - `timeout -k 5 20 curl -s http://127.0.0.1:9797/status` — report the `pool` block: `busy`, `total`, `idle`, `queued`, `perSite`, and whether the new fields `busyWatchdogMs` and `perSiteMax` are present (their ABSENCE means the deployed binary is still the old one).
  - `timeout -k 5 20 curl -s http://127.0.0.1:9797/health` — report `ok` and any `stuckness` / `build` blocks.
  - `timeout -k 5 20 grep -c perSiteMax /opt/ui2api/dist/prompt/pool.js` and `timeout -k 5 20 cat /opt/ui2api/dist/runtime/build-info.json 2>&1` — whether the deployed binary carries the fix and the build stamp.
  These are READ-ONLY. Do NOT restart, deploy, or kill anything yourself.

WHEN TERMINAL:
1. Final pipeline `status` verbatim.
2. Each job: name, status, duration, runner (or NO RUNNER).
3. **WERE THE SUITE TOTALS PRINTED?** This is the headline. Grep the verify trace for `# tests`, `# pass`, `# fail`, `# suites` and quote them EXACTLY. If absent, say so and invent nothing.
4. If it FAILED: quote the actual failing test names and assertion messages, and say explicitly which of 569's single failure is fixed and what (if anything) replaced it. Distinguish an assertion failure from a timeout kill (`ERROR: Job failed: execution took longer than 30m0s seconds`).
5. If it SUCCEEDED: quote the totals, and report the post-deploy live-service state as described above.

BOUNDS:
- Do NOT modify any file. No `git push`, `git commit`, `git add`, no git writes. No service restarts.
- Do NOT fix anything. Report it.
- Every command carries a real `timeout -k 5 <secs>`.

REPORT (terse, this exact shape):
- PIPELINE ID for 3a2adb9 and its final status verbatim
- SUITE TOTALS: `# tests` / `# pass` / `# fail` / `# suites` / duration quoted exactly (or "NOT PRINTED")
- JOBS: one line each — name, status, duration, runner (or NO RUNNER)
- IF FAILED: exact failing test names and assertion messages, and the explicit before/after against 569
- HANG SIGNAL: was the log ever silent >5 min?
- DEPLOY: did it run, its status, and its health re-check line
- POST-DEPLOY LIVE SERVICE (if deploy succeeded): the `pool` block from /status, whether `busyWatchdogMs`/`perSiteMax` are present, the `ok` and `stuckness`/`build` blocks from /health, `grep -c perSiteMax /opt/ui2api/dist/prompt/pool.js`, and the contents of `/opt/ui2api/dist/runtime/build-info.json`
- RUNNER STATUS: whether a runner was attached — report even on success
- HONESTY NOTE: what you could not determine
Do not claim anything you did not measure. "CI running" is legitimate; "tests pass" without the log is not.
