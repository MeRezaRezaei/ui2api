You are an L2 agent. Your ENTIRE job is to watch ONE GitLab CI pipeline and report its result. You do not fix anything. You do not touch any file. You do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do exactly this one thing, then report.

=== YOUR TASK: watch the pipeline for commit 0a3067f ===

- GitLab, host `gitlab.pubg-sell.ir`, project `MeRezaRezaei/ui2api`, branch `main`, commit `0a3067f` (titled "GOAL 157: every gate measures the REPO; the property the operator needs is the RUNNING SERVICE"). It was just pushed, so a NEW pipeline should exist for it.
- **Every command MUST be prefixed with `export GITLAB_HOST=gitlab.pubg-sell.ir`**, e.g. `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=3"`. Without it glab reads origin's fetch URL (GitHub) and falsely reports "no GitLab remotes found". **`glab ci status` is unreliable here — use `glab api` directly.**
- FIRST STEP: find the pipeline id for THIS commit. `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines?ref=main&per_page=5"` and pick the one whose `sha` starts with `0a3067f`. The PREVIOUS pipeline was **551** on commit `4ef0dfd` and it FAILED (verify hung 26 min and was killed by the 30m job timeout) — do NOT report on 551; report on the pipeline for `0a3067f`. If no pipeline for `0a3067f` appears within ~2 minutes, keep rechecking with the bounded sleep pattern; if it still has not appeared after ~5 minutes, report that NO pipeline was created for the commit (that is a real finding, not a reason to keep waiting forever).
- The pipeline has stages `build`, `verify`, `deploy` and jobs named `build`, `verify`, `deploy`.

THE WAITING RULE (this repo's standing rule, and it overrides any "never sleep" guidance):
- WAIT = a bounded sleep FOLLOWED BY A REAL RECHECK: `timeout -k 5 90 sleep 60 && <recheck>`. The recheck must re-query the pipeline and read `status`.
- FORBIDDEN: a single indefinite blocking wait, giving up, reporting a pending item as done, and re-reading nothing while claiming progress.
- Check JOBS too, so you can name WHICH job failed and why: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/<id>/jobs"`.
- The `verify` job runs the full ~150-file suite. **It has a 30-minute job timeout.** Last time it hung for 26 minutes and was killed. This time the live-probe hang is supposed to be fixed, so a healthy run should be substantially faster than 30 minutes. If it goes silent for more than ~5 minutes with no log output, say so explicitly as a possible hang — that is the signal that matters, and it is the exact failure we are testing for. You can peek at progress: `glab api "projects/MeRezaRezaei%2Fui2api/jobs/<verify_job_id>/trace" | tail -20`.
- **An id proves a job was CREATED, not that it passed.** Before reporting green, confirm a runner was attached: the jobs API includes `runner` — if `runner` is null for every job, the channel is unproven and you must say `CI channel unproven` rather than claiming success.

WHEN TERMINAL (`success` / `failed` / `canceled` / `skipped`):
1. Report the final pipeline `status` verbatim.
2. List each job: name, status, duration, runner description (or `NO RUNNER`).
3. If it FAILED: get the failing job's trace (`glab api "projects/MeRezaRezaei%2Fui2api/jobs/<job_id>/trace"`) and report the ACTUAL failures — the failing test names, the assertion messages, the exit code. Grep for `not ok`, `✖`, `AssertionError`, `error TS`, `# tests`, `# pass`, `# fail`, `# suites`. **Report the suite totals if they were printed; if the run was killed before the reporter printed them, say exactly that and do NOT invent a count.** A timeout kill looks like `ERROR: Job failed: execution took longer than 30m0s seconds` — distinguish that from assertion failures, because they are different problems.
4. If it SUCCEEDED: report each job's duration and quote the suite totals the verify job printed.
5. **Specifically report whether the suite totals were printed at all.** Last run they were NOT, because the reporter never finished. Totals present = the suite completed. That distinction is the headline of your report.

BOUNDS:
- Do NOT modify any file. No `git push`, `git commit`, `git add`, no git writes.
- Do NOT fix anything. Report it.
- Every command carries a real `timeout -k 5 <secs>`.

REPORT (terse, this exact shape):
- PIPELINE ID for 0a3067f (and its final status verbatim)
- WERE THE SUITE TOTALS PRINTED? yes/no — this is the headline
- If totals: quote `# tests` / `# pass` / `# fail` / `# suites` exactly
- JOBS: one line each — name, status, duration, runner (or NO RUNNER)
- IF FAILED: the exact failing test names and assertion messages quoted from the trace, and whether it was an assertion failure or a timeout kill
- IF IT WENT SILENT: how long the log was silent and when it was last updated (this is the hang signal)
- RUNNER STATUS: whether a runner was attached — report this even on success
- HONESTY NOTE: what you could not determine
Do not claim anything you did not measure. "CI running" is a legitimate report; "tests pass" without the log is not.
