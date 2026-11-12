You are an L2 agent. Your ENTIRE job is to watch ONE GitLab CI pipeline and report its result. You do not fix anything. You do not touch any file. You do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do exactly this one thing, then report.

=== YOUR TASK: watch the pipeline for commit cec212e ===

- GitLab, host `gitlab.pubg-sell.ir`, project `MeRezaRezaei/ui2api`, branch `main`, commit `cec212e` ("GOAL 157 slice 2: CI 561's 23 failures closed..."). Just pushed, so a NEW pipeline exists for it.
- **Every command MUST be prefixed with `export GITLAB_HOST=gitlab.pubg-sell.ir`**, e.g. `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=5"`. Without it glab reads origin's fetch URL (GitHub) and falsely reports "no GitLab remotes found". **`glab ci status` is unreliable here — use `glab api` directly.**
- FIRST STEP: find the pipeline id for THIS commit via `glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=5"`, choosing the one whose `sha` starts with `cec212e`. **PRIOR PIPELINES FOR CONTEXT, do not report on them:** 551 (on 4ef0dfd) hung 26 min and was killed; 561 (on 0a3067f) failed in 4m53s with 23 assertion failures. The whole point of this commit is that those 23 are now fixed, so the interesting signal is whether the count went to zero.
- Stages/jobs: `build`, `verify`, `deploy`.

THE WAITING RULE (this repo's standing rule, overrides any "never sleep" guidance):
- WAIT = a bounded sleep FOLLOWED BY A REAL RECHECK: `timeout -k 5 90 sleep 60 && <recheck>`. The recheck must re-query the pipeline and read `status`.
- FORBIDDEN: one indefinite blocking wait, giving up, reporting a pending item as done, re-reading nothing while claiming progress.
- Check JOBS too: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/<id>/jobs"`.
- `verify` runs the full ~152-file suite with a 30-minute job timeout. Pipeline 561's verify took 4m53s, so expect roughly that. If the log goes SILENT for more than ~5 minutes, say so explicitly as a possible hang — that is the regression signal this commit is meant to prevent. You can peek: `glab api "projects/MeRezaRezaei%2Fui2api/jobs/<verify_job_id>/trace" | tail -20`.
- **An id proves a job was CREATED, not that it passed.** Confirm a runner was attached: the jobs API includes `runner`. If `runner` is null for every job, say `CI channel unproven` rather than claiming success.
- **The `deploy` job matters here and is a first-class result, not a footnote.** It deploys to `/opt/ui2api` and restarts `ui2api-api.service`. If it runs, the currently-wedged daemon (4/4 pool workers busy on copilot, busyMs ~4.8 hours) gets replaced by a build that contains the GOAL 156/157 fixes. Report its status explicitly.

WHEN TERMINAL (`success` / `failed` / `canceled` / `skipped`):
1. Final pipeline `status` verbatim.
2. Each job: name, status, duration, runner (or NO RUNNER).
3. **WERE THE SUITE TOTALS PRINTED?** This is the headline. Grep the verify trace for `# tests`, `# pass`, `# fail`, `# suites`. Pipelines 551 and 561 both printed NO totals (551 was killed mid-run; 561's reporter never reached its footer). If totals appear, quote them EXACTLY. If they do not, say so and do NOT invent a count.
4. If it FAILED: get the trace and report the ACTUAL failing test names and assertion messages, grepping `not ok`, `✖`, `AssertionError`, `error TS`. Distinguish an assertion failure from a timeout kill (`ERROR: Job failed: execution took longer than 30m0s seconds`) — they are different problems. Compare the failing set against the 23 from pipeline 561 and say explicitly which of the 23 are now fixed and which remain.
5. If it SUCCEEDED: quote the totals and each job's duration.
6. If `deploy` ran: report its status and, if its log shows the health re-check, quote that line.

BOUNDS:
- Do NOT modify any file. No `git push`, `git commit`, `git add`, no git writes.
- Do NOT fix anything. Report it.
- Every command carries a real `timeout -k 5 <secs>`.

REPORT (terse, this exact shape):
- PIPELINE ID for cec212e and its final status verbatim
- WERE THE SUITE TOTALS PRINTED? yes/no — this is the headline
- If totals: `# tests` / `# pass` / `# fail` / `# suites` quoted exactly
- JOBS: one line each — name, status, duration, runner (or NO RUNNER)
- IF FAILED: the exact failing test names and assertion messages, AND an explicit before/after against pipeline 561's 23 — which are fixed, which remain
- HANG SIGNAL: was the log ever silent >5 min? when was it last updated?
- DEPLOY: did it run, what was its status, and what did its health re-check say
- RUNNER STATUS: whether a runner was attached — report even on success
- HONESTY NOTE: what you could not determine
Do not claim anything you did not measure. "CI running" is legitimate; "tests pass" without the log is not.
