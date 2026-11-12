You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: establish the GROUND TRUTH about the GitHub `origin` divergence and what it now means. You may nest subagents. This is primarily a MEASUREMENT task; change only what the measurement proves must change, and be very conservative — the repos involved are live remotes.

## WHY THIS MATTERS MORE THAN THE RUNNER-UP SUGGESTS

The goals index lists this as runner-up #4 and frames it as awaiting an operator decision because "force-push and merge are both irreversible". **That framing may now be obsolete.** The topology was decided and implemented this session:

    GitLab   MeRezaRezaei/ui2api       ACTOR. Full history, .brain tracked, CI runs here.
    PUBLIC   MeRezaRezaei/ui2api       SANITIZED copy. NOW PUBLIC. Verified 0 on every class.
    PRIVATE  MeRezaRezaei/ui2api-full   Complete record: 3 branches, 30 tags, .brain intact.
    PRIVATE  MeRezaRezaei/operator-brain

`origin` had a GitHub push URL, which caused a serious incident earlier today (a direct push wrote the full corpus into the public destination). That push URL has been REMOVED. Verify that, do not assume it.

## YOUR JOB

1. **Establish the current divergence, measured.** `origin` fetches from GitHub `MeRezaRezaei/ui2api`; its push URLs should now be GitLab ONLY. Measure: `git remote -v`, `git remote get-url --push --all origin`, `git ls-remote` on each remote, and the merge-base / ahead-behind between local `main`, `origin/main` (GitHub) and GitLab `main`. The index claims GitHub was 116-130 commits behind on a divergent branch — **verify that number, it has probably moved.**
2. **Determine what `origin/main` (GitHub) actually CONTAINS now**, and whether any of it is work that exists nowhere else. This is the only question that matters: if every GitHub commit is reachable from GitLab, the divergence is cosmetic and GitHub is a pure mirror that CI overwrites anyway. If some commits exist ONLY on GitHub, that is unpreserved work and it is urgent. Check specifically whether the stale branch data is already preserved — a previous session pushed branches and tags to `ui2api-full` and verified them there, so confirm that independently rather than trusting it.
3. **Confirm the public repo is not being written by anything except the sanitizer.** Enumerate every writer to `MeRezaRezaei/ui2api` on GitHub: which remotes, which CI jobs, which scripts. Specifically confirm that no `origin` push path can still reach it, and that `github_release` publishes to `$GITHUB_FULL_REPO` and not to the public destination.
4. **Then, and only then, RECOMMEND.** Options to weigh: (a) leave `origin` as a fetch-only mirror of a repo CI force-pushes — harmless but confusing; (b) repoint `origin` to GitLab and give the GitHub URL a different remote name, so `git push origin` can never again reach a sanitized mirror; (c) something else. **Decide and justify.** The operator has delegated judgement calls and is overloaded, and I will act on your recommendation — so make it a real recommendation with the risk of each option named, not a menu.
5. If and only if your measurement PROVES nothing exists solely on GitHub, you MAY make the local remote-configuration change. That is the ONLY change you are authorised to make. Do NOT force-push anything, do NOT delete any remote ref, do NOT touch CI config, and do NOT change the GitHub repositories.

## CONSTRAINTS (binding)

- **Never force-push, never delete a ref, never change a GitHub repo's settings or visibility.** These are live remotes and both are irreversible. Even if it looks obviously right.
- Do NOT run `git add`, `git commit`, or `git push` at all. The one exception is a local `git remote set-url`/`--delete --push` if and only if step 5's condition is met — and report exactly what you changed.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed.
- Do NOT `git checkout`/`git stash`/`git reset` anything.
- Every remote-touching command bounded: `timeout -k 30 90`. Exit 124 is a NAMED FAILURE to report.
- Never print secret material. `GH_TOKEN`/`GITLAB_TOKEN` are masked — reference names only. If a remote URL embeds a credential, redact it in your report.
- **Do not claim a divergence count you did not measure.** If `git ls-remote` or a fetch fails, say so and say why, rather than repeating the index's number. A number in the goals index has already proven unreliable twice in this project.

## DELIVER
1. Measured divergence, per remote, with the commands and real output.
2. Whether any commit exists ONLY on the GitHub public repo — the decisive question, answered with evidence.
3. Confirmation of the writer inventory: what can and cannot write to the public destination.
4. Your RECOMMENDATION, with the risk of each option named, and whether step 5's precondition was met.
5. What you changed, if anything, and the exact command.
6. What you could NOT determine, named plainly.
