You are an L2 investigation lane in /home/me/Documents/projects/ui2api. ONE job: explain why the GitLab CI job `opencode_preflight` keeps failing, and whether that failure is a REAL problem or a misconfiguration. You produce a DIAGNOSIS and a fix PROPOSAL. Do NOT spawn subagents.

## THE FACTS

Project `5` (`MeRezaRezaei/ui2api`) on `https://gitlab.pubg-sell.ir`. Read CI state with:

    export GITLAB_HOST=gitlab.pubg-sell.ir
    glab api "projects/5/pipelines?per_page=5"
    glab api "projects/5/pipelines/<id>/jobs"
    glab api "projects/5/jobs/<job_id>/trace"     # pipe through: sed 's/\x1b\[[0-9;]*m//g'

Every command bounded: `timeout -k 15 60 <cmd>`.

- `opencode_preflight` FAILED on the most recent pipelines (992 and earlier).
- `agent_reap` SUCCEEDS on the same pipelines.
- Both jobs are defined in `.gitlab-ci.yml` and configured by `.gitlab/ui2api.profile.yml` + `.opencode-ci/`.
- There is a deliberate project switch `OPENCODE_ALLOW_PIPELINE`, currently set to `false` as a GitLab CI variable.

## THE CENTRAL QUESTION

Is `opencode_preflight` failing because of a genuine defect, or because the project has **deliberately switched the agent-tail feature off** (`OPENCODE_ALLOW_PIPELINE=false`) while leaving the job defined and running?

Those demand opposite responses. A job that is intentionally disabled should be removed, or made to SKIP cleanly and report as skipped — a permanently-red job on every pipeline trains people to ignore red, which is the exact failure class this project keeps fighting. A job that is supposed to work and is broken is a real defect.

Establish which, from evidence: the job's `if:`/rule conditions, what the switch actually gates, what the trace says it did, and whether the switch is set to false in the repo or only in GitLab CI variables (check both — a variable that exists only on the server is invisible to the repo and to a fresh clone, which is itself worth reporting).

## ALSO ANSWER

1. **Why does `agent_reap` succeed while `opencode_preflight` fails**, when both are agent-tail jobs? They presumably differ in what they call. Find the difference and say whether it is meaningful or accidental.
2. **Is the failure an OmniRoute/provider problem?** There is history of a custom-provider 403 in this project, and CI credentials for it were recently provisioned (`OMNIROUTE_API_KEY`, masked). If the trace shows an auth/403/provider error, that is a DIFFERENT fix from a misconfigured rule, and much more important — say which it is, quoting the trace.
3. **What is the minimal correct fix?** Concretely: if it is a disabled feature, propose the exact `.gitlab-ci.yml` change that makes the job report honestly (skip with a reason) instead of failing. If it is a real defect, propose the actual fix. If it is both, propose both. Show the diff; do not apply it.
4. **Should the switch be flipped on?** Give a recommendation with reasoning. If flipping it on would start a feature the operator has not asked for, say so and recommend leaving it off. Note that the operator is currently overloaded and has delegated judgement calls, so give a clear recommendation rather than a menu.

## CONSTRAINTS (binding)

- **Do NOT edit any file.** This is a diagnosis. Leave the tree alone.
- Do NOT run `git add`, `git commit`, `git checkout`, or `git stash`. Other lanes are working in this tree.
- **Never print a secret.** `OMNIROUTE_API_KEY`, `GITLAB_TOKEN`, `GH_TOKEN` are masked; do not attempt to reveal them and do not echo any value you encounter. Reference variable NAMES only.
- Every command bounded with `timeout -k 15 <secs>`. Exit 124 is a NAMED FAILURE to report, not a silent retry.
- Do not "fix" the job by deleting it without saying so explicitly and arguing it — a removed gate is a real decision with a real cost, not a cleanup.

## DELIVER
1. Verdict: deliberate-disabled, real defect, or both — with the evidence.
2. The exact trace lines that prove it, quoted.
3. Why `agent_reap` differs, and whether that difference is intentional.
4. Whether it is a provider/403 problem, quoted evidence either way.
5. The minimal fix as a concrete diff, plus your recommendation on whether to enable the switch.
6. Commands + real output.
7. What you could NOT determine, named plainly.
