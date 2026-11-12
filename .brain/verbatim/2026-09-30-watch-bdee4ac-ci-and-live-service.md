You are an L2 agent. Your ENTIRE job is to watch ONE GitLab CI pipeline and report its result, INCLUDING the post-deploy live-service state. You do not fix anything. You do not touch any file. You do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do exactly this one thing, then report.

=== YOUR TASK: watch the pipeline for commit bdee4ac, then report what the DEPLOYED SERVICE actually looks like ===

- GitLab, host `gitlab.pubg-sell.ir`, project `MeRezaRezaei/ui2api`, branch `main`, commit `bdee4ac` ("the suite hung again and the log could not name the file, so it was measured instead"). Just pushed.
- **Every glab command MUST be prefixed with `export GITLAB_HOST=gitlab.pubg-sell.ir`**. Without it glab reads origin's fetch URL (GitHub) and falsely reports "no GitLab remotes found". **`glab ci status` is unreliable — use `glab api` directly.**
- Find the id: `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=5"`, choose the one whose `sha` starts with `bdee4ac`.
- **HISTORY, for context only — do not report on these:** 551 hung 26m (killed, no totals); 561 failed 4m53s with 23 assertion failures, no totals; 569 failed with 1 failure and DID print totals (1844 tests / 1826 pass / 1 fail / 17 skipped / 151s); 573 hung again and was killed at the 30m cap with no totals. The hang in 573 was `test/status-honesty.test.ts` and this commit fixes it. The runner has also been CONTENDED: pipeline 573's `build` sat `pending` with `runner: null` for ~15 minutes because the single untagged runner was busy with another project, and this box runs 5+ sibling projects at load 20–38. A long `pending` phase is runner contention, NOT a failure — report it as such.
- Jobs: `build`, `verify`, `deploy`.

THE WAITING RULE (this repo's standing rule, overrides any "never sleep" guidance):
- WAIT = a bounded sleep FOLLOWED BY A REAL RECHECK: `timeout -k 5 90 sleep 60 && <recheck>`.
- FORBIDDEN: one indefinite blocking wait, giving up, reporting a pending item as done, re-reading nothing while claiming progress.
- Jobs: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/<id>/jobs"`.
- **EXPECTED VERIFY RUNTIME IS NOW ~940 SECONDS (~16 minutes), measured locally on this box after the fix.** So do NOT call a 5–15 minute verify a hang. The file `prod-live-chat-surface-probe.test.ts` accounts for ~94% of that wall time and prints roughly one line every four minutes, which LOOKS like a hang in a CI log but is not. Report the log's last-line timestamp so the silence is visible, and keep waiting until terminal. The job cap is 30 minutes.
- **An id proves a job was CREATED, not that it passed.** Confirm a runner was attached (the jobs API includes `runner`). If `runner` is null for every job, say `CI channel unproven`.

=== THE MOST IMPORTANT PART: THE POST-DEPLOY LIVE SERVICE ===

`deploy` stages to `/opt/ui2api`, runs `npm ci && npm run build` there, restarts `ui2api-api.service`, and health-checks. The currently-running daemon is WEDGED and predates every fix in the last three commits: measured at 21:26Z it read `busy: 4, total: 4, idle: 0, queued: 1`, all four workers `site:"copilot"` with `busyMs` around 30,600,000 (8.5h and climbing), `GET /health` answering `ok: true` anyway, and NO `busyWatchdogMs` / `perSiteMax` fields at all.

**IF `deploy` RUNS** (it only runs when verify passes), wait a further 60–90s (bounded sleep + real recheck) and then measure, all READ-ONLY with plain curl:
- `timeout -k 5 20 curl -s http://127.0.0.1:9797/status` — report the `pool` block: `busy`, `total`, `idle`, `queued`, `perSite`, whether `busyWatchdogMs` and `perSiteMax` are now PRESENT (their absence means the old binary is still running), and each worker's `site`/`busyMs`.
- `timeout -k 5 20 curl -s http://127.0.0.1:9797/health` — report `ok` and the `stuckness` and `build` blocks.
- `timeout -k 5 20 grep -c perSiteMax /opt/ui2api/dist/prompt/pool.js` — expect non-zero now.
- `timeout -k 5 20 cat /opt/ui2api/dist/runtime/build-info.json` — the deployed build stamp; expect a real commit sha, not null.
- `timeout -k 5 20 cat /tmp/ui2api-deploy.log 2>/dev/null | tail -20` if such a log exists, or quote the deploy job's own health re-check line from its trace.
**IF `deploy` IS SKIPPED**, say so plainly and report the wedged pre-deploy state above as unchanged — do NOT deploy, restart, or kill anything yourself.

WHEN TERMINAL:
1. Final pipeline `status` verbatim.
2. Each job: name, status, duration, runner (or NO RUNNER).
3. **SUITE TOTALS** — the headline. Grep the verify trace for `# tests`, `# pass`, `# fail`, `# suites`, `# skipped` and quote them EXACTLY. If absent, say "NOT PRINTED" and invent nothing.
4. If it FAILED: quote the exact failing test names and assertion messages; say explicitly which of 573's hang is fixed and what (if anything) replaced it. Distinguish an assertion failure from a timeout kill (`ERROR: Job failed: execution took longer than 30m0s seconds`).
5. **CONTEXT FOR ANY REMAINING FAILURES:** the 7 fails measured locally after the fix were 3 `vault-permission-census`, 3 `wigolo-engine` (both pre-existing/environmental, rc=1 in the pre-fix per-file scan) and 1 `consumer-abstraction-gate` (which this commit fixes). If those appear, say so explicitly.

BOUNDS:
- Do NOT modify any file. No git writes. No service restarts, no deploys, no killing processes.
- Do NOT fix anything. Report it.
- Every command carries a real `timeout -k 5 <secs>`.

REPORT (terse, this exact shape):
- PIPELINE ID for bdee4ac and its final status verbatim
- SUITE TOTALS quoted exactly, or "NOT PRINTED"
- JOBS: one line each — name, status, duration, runner (or NO RUNNER)
- THE HANG QUESTION: how long verify ran, and the timestamp of its last log line — was it ~16 min of quiet work or a genuine stall?
- IF FAILED: exact failing test names + assertion messages, and the before/after against 573's hang
- DEPLOY: ran or skipped; if it ran, its status and its health re-check line
- POST-DEPLOY LIVE SERVICE (only if deploy ran): the /status pool block, presence of busyWatchdogMs/perSiteMax, /health `ok` + `stuckness` + `build`, `grep -c perSiteMax /opt/ui2api/dist/prompt/pool.js`, and the contents of `/opt/ui2api/dist/runtime/build-info.json`
- RUNNER STATUS: whether a runner was attached, and how long any job sat pending
- HONESTY NOTE: what you could not determine
Do not claim anything you did not measure. "CI running" is legitimate; "tests pass" without the log is not.
