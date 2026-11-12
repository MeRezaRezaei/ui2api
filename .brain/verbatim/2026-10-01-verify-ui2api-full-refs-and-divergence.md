You are an L2 read-only investigator on a Linux box. ONE job: INDEPENDENTLY verify whether the branches and tags that once lived on the GitHub repo `MeRezaRezaei/ui2api` are genuinely preserved in the PRIVATE repo `MeRezaRezaei/ui2api-full` on GitHub. A previous session claimed it pushed them there and verified them; we do NOT trust that claim and are re-verifying from scratch.

## WHY THIS IS THE DECISIVE QUESTION
The public GitHub repo `MeRezaRezaei/ui2api` currently has only TWO branches: `main` (2a3b271a1ee438df777e1806fcbdd8c90503f5ce) and `perf-optimization` (922d50b9b562a5ae843fd43c65fbc410282e4b48). The GitLab repo has `main` (d023a37b40c0abba965d1fd1a630cb88dae2e7d0) and `ci/perf-optimization` (a6634e1c0b9dd7c0f1186e8b272a898c6fcec7c0) plus 4 tags. We need to know whether any commit reachable ONLY from the GitHub branches is UNPRESERVED — i.e. exists nowhere on GitLab and nowhere in `ui2api-full`. If nothing is unpreserved, the GitHub divergence is cosmetic. If something is unpreserved, it is URGENT work loss.

## HARD CONSTRAINTS (binding)
- READ-ONLY on all remotes. Do NOT push, do NOT create/delete refs, do NOT change repo settings or visibility, do NOT fork. `git ls-remote` and `gh api` READ calls only.
- Do NOT add any remote to /home/me/Documents/projects/ui2api (it would mutate the repo config other agents rely on). Instead use `git ls-remote <URL>` with an explicit URL, and `gh api` for API reads.
- Every remote/network command bounded: `timeout -k 30 90`. Exit 124 is a NAMED FAILURE to report, never silently retried.
- NEVER print secret material. Reference `GH_TOKEN` / `GITLAB_TOKEN` by NAME only. Redact any credential embedded in a URL.
- Do NOT claim anything you did not measure. Quote real command output.

## TASKS
1. Enumerate ALL refs on the private repo `MeRezaRezaei/ui2api-full`:
   `timeout -k 30 90 git ls-remote https://github.com/MeRezaRezaei/ui2api-full.git`
   Report every branch and every tag, with SHAs. Count them.
2. Compare against the GitHub public repo `MeRezaRezaei/ui2api`:
   `timeout -k 30 90 git ls-remote https://github.com/MeRezaRezaei/ui2api.git`
   For each branch that exists on the PUBLIC repo, determine whether that exact SHA (or a commit containing it) is ALSO present in `ui2api-full`. Specifically: is `922d50b9b562a5ae843fd43c65fbc410282e4b48` (public `perf-optimization`) present in `ui2api-full`? Is `2a3b271a1ee438df777e1806fcbdd8c90503f5ce` (public `main`) present there?
   Use `gh api repos/MeRezaRezaei/ui2api-full/commits/<sha>` (read-only) or the local object database, and report exactly what you find. A 200 means present, a 404 means absent — quote which.
3. Use the GitHub compare API to determine reachability, read-only:
   `timeout -k 30 90 gh api "repos/MeRezaRezaei/ui2api-full/compare/<base>...<head>"` as needed. The key question: is the public repo's `perf-optimization` tip an ancestor of any `ui2api-full` ref? Report `status` (`ahead`/`behind`/`identical`/`diverged`) and `ahead_by`/`behind_by` verbatim.
4. ALSO verify the commit count claim. The project goals index claims GitHub was "116-130 commits behind on a divergent branch". Measure the real numbers between the public GitHub repo and GitLab. You may need objects; if a commit is not in the local repo at /home/me/Documents/projects/ui2api you may fetch READ-ONLY into an ISOLATED scratch namespace, e.g.
   `git -C /home/me/Documents/projects/ui2api fetch --no-tags https://github.com/MeRezaRezaei/ui2api-full.git '+refs/heads/*:refs/scratch-full/*'`
   and similarly for GitLab if needed (`https://gitlab.pubg-sell.ir/MeRezaRezaei/ui2api.git` → `refs/scratch-gl/*`).
   IMPORTANT: you MAY create refs under `refs/scratch-full/*` and `refs/scratch-gl/*` ONLY. You MUST NOT modify or delete any other ref, and MUST NOT touch `refs/remotes/*`, `refs/heads/*`, or the index/worktree. Do NOT checkout, stash, or reset anything. The worktree must stay clean — verify with `git status --short` and report it at the end.
   Then measure with e.g. `git rev-list --left-right --count <sha>...<sha>` and `git merge-base <a> <b>`.
   Report the TRUE current numbers. If the index's 116-130 figure is wrong, say so plainly and give the real number.

## DELIVER
1. Full ref listing of `ui2api-full` (branches + tags, with SHAs and counts).
2. For each public-repo branch SHA: is it preserved in `ui2api-full`? Present/absent, with the exact API response status you observed.
3. Reachability verdict: does ANY commit reachable only from the public GitHub repo fail to appear in `ui2api-full`? This is the decisive answer — answer it explicitly and name the evidence.
4. The REAL current divergence numbers between public GitHub `main` / `perf-optimization` and GitLab `main`, with the commands used. State plainly whether the index's "116-130 commits behind, divergent branch" claim is accurate, stale, or wrong.
5. Confirmation the worktree stayed clean (`git status --short` output).
6. What you could NOT determine, named plainly.

Quote real output. Do not pad.
