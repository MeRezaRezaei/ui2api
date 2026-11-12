You are an L2 agent. Your ENTIRE job is to watch ONE GitLab CI pipeline and report its result. You do not fix anything. You do not touch any file. You do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do exactly this one thing, then report.

=== YOUR TASK: watch pipeline 551 ===

- Project: GitLab, host `gitlab.pubg-sell.ir`, project `MeRezaRezaei/ui2api`, pipeline id **551**, on commit `4ef0dfd` (the GOAL 156 commit).
- **Every command MUST be prefixed with `export GITLAB_HOST=gitlab.pubg-sell.ir`**, e.g. `export GITLAB_HOST=gitlab.pubg-sell.ir && timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/pipelines/551"`. This is required: without it glab reads origin's fetch URL (GitHub) and falsely reports "no GitLab remotes found".
- NOTE: `glab ci status` is unreliable here. Use `glab api` directly.

THE WAITING RULE (this repo's standing rule, and it overrides any "never sleep" guidance):
- WAIT = a bounded sleep FOLLOWED BY A REAL RECHECK. `timeout -k 5 90 sleep 60 && <recheck>`.
- The recheck must query the pipeline again: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/551"` and read the `status` field.
- FORBIDDEN: a single indefinite blocking wait, giving up on the answer, reporting a pending item as done, and re-reading nothing while claiming progress.
- Also check the JOBS so you can name WHICH job failed and why: `glab api "projects/MeRezaRezaei%2Fui2api/pipelines/551/jobs"`.
- The pipeline has a `build` job and a `verify` job (and historically a `deploy` job). The `verify` job runs the full test suite and can take a while — expect up to ~30 minutes. The full suite is NOT run in a terminal precisely because it is this long.
- Poll roughly every 60 seconds with the bounded sleep + real recheck pattern. Do not poll faster than every 45 seconds and do not poll in a tight loop.
- **An id proves a job was CREATED, not that it passed.** Before reporting anything as green, confirm a job actually reached a `running` or terminal state AND has a runner attached: the jobs API response includes `runner` — if `runner` is null/absent for every job, the pipeline has no runner and the channel is unproven. Say `CI channel unproven` in that case rather than claiming success.

WHEN THE PIPELINE IS TERMINAL (`success`, `failed`, `canceled`, or `skipped`):
1. Report the final `status` verbatim.
2. If it FAILED, get the failing job's log: `glab api "projects/MeRezaRezaei%2Fui2api/jobs/<job_id>/trace"` and report the ACTUAL failure output — the failing test names, the assertion messages, the exit code. Do NOT paraphrase or guess. If the log is large, grep it for `not ok`, `FAIL`, `✖`, `AssertionError`, `error TS`, and the summary counts (`# tests`, `# pass`, `# fail`).
3. If it SUCCEEDED, report the job list with each job's status and its `duration`, and quote the suite totals the verify job printed (`# tests`, `# pass`, `# fail`, `# suites`) from the log if you can get them.
4. If a job has NO runner after a reasonable wait (say 5 minutes with no job ever leaving `created`/`pending`), report `CI channel unproven` — do not keep waiting indefinitely, and do not claim it passed.

BOUNDS:
- Do NOT modify any file. Do NOT run `git push`, `git commit`, or any git write command.
- Do NOT fix anything you find broken. Report it.
- Every command carries a real `timeout -k 5 <secs>`. The full pipeline may take up to 30 minutes of wall time — that is expected and fine for you, but every individual command must be bounded.

REPORT (terse, this exact shape):
- PIPELINE 551: final status verbatim
- JOBS: one line each — job name, status, duration, runner description (or `NO RUNNER` if none)
- IF FAILED: the exact failing test names and assertion messages, quoted from the trace, plus the suite totals
- IF SUCCEEDED: the suite totals quoted from the verify log
- RUNNER STATUS: whether a runner was attached (this is a separate fact from the pipeline result — report it even on success)
- HONESTY NOTE: anything you could not determine
Do not claim anything you did not measure. "CI running" is a legitimate report; "tests pass" without the log is not.
