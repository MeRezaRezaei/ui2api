You are an L2 investigation agent. You do EXACTLY the tasks below and nothing else. You must NOT re-plan, widen scope, or start any work not asked.

HARD PROHIBITION: you are READ-ONLY. NEVER run any command that writes to GitHub or GitLab: no `git push` (any form), no `gh workflow run`, no `gh pr merge`, no `gh api -X POST/PATCH/PUT/DELETE`, no `glab` write, no file modification anywhere. All `gh` and `glab` calls MUST be read-only (view/list/api with GET). If a `gh` command would modify state, do not run it.

EVERY command must be bounded: `timeout -k 5 <secs> <cmd>`. Use `timeout -k 5 60` for network calls. Exit 124 is a NAMED failure — report it, never retry in a loop.

WORKING DIRECTORY: /home/me/Documents/projects/ui2api

CONTEXT: This repo must NEVER be public — it tracks a `.brain/` directory containing the operator's private IP, and the project rule is that `.brain/` must never reach a public remote. Local main HEAD is 4ef0dfde609dec8993d00d820238c7e18aee8598. GitHub's main, as fetched locally, is 5bb251157cbb043418df54fa3750ce2fc6b00018. We need to confirm GitHub's LIVE state matches that, and that the repo is still private.

YOUR TASKS — report the actual command output as evidence:

1. Repo privacy + metadata:
   `timeout -k 5 60 gh repo view MeRezaRezaei/ui2api --json isPrivate,visibility,defaultBranchRef,pushedAt,owner,url 2>&1`
   If `gh` is missing or unauthenticated, report that plainly as the result.

2. The LIVE branch head on GitHub — this is the critical check. Does GitHub's actual main match what we fetched (5bb2511...)?
   - `timeout -k 5 60 gh api repos/MeRezaRezaei/ui2api/branches/main --jq '.commit.sha' 2>&1`
   - `timeout -k 5 60 gh api repos/MeRezaRezaei/ui2api/commits/main --jq '.sha, .commit.author.date, .commit.message' 2>&1`
   State explicitly: MATCHES the fetched 5bb2511, or DIFFERS (and if it differs, give the actual sha).

3. Recent GitHub Actions runs around the regression window (the suspect head is dated 2026-09-26 19:51:38 +0200, i.e. ~2026-09-26 17:51 UTC):
   - `timeout -k 5 60 gh run list --repo MeRezaRezaei/ui2api --limit 15 2>&1`
   - For any run created on or around 2026-09-26, fetch its details: `timeout -k 5 60 gh run view <id> --repo MeRezaRezaei/ui2api --json name,event,status,conclusion,createdAt,headBranch,headSha,url 2>&1`
   - Note which runs used a SELF-HOSTED runner vs GitHub-hosted — a self-hosted runner executing arbitrary repo code is a candidate cause of a push. Look for the runner name in the run list output if present.
   - For any suspicious or failing run: `timeout -k 5 60 gh run view <id> --repo MeRezaRezaei/ui2api --log-failed 2>&1 | head -50`

4. Repo collaborators / automation surface (read-only):
   - `timeout -k 5 60 gh api repos/MeRezaRezaei/ui2api/collaborators --jq '.[].login' 2>&1`
   - `timeout -k 5 60 gh api repos/MeRezaRezaei/ui2api/hooks --jq '.[] | {id, name, active, events}' 2>&1`
   A webhook hook or an unexpected collaborator is a candidate cause. Report what exists; "empty list" is a valid result.

5. Cross-check GitLab is intact and private (read-only), so we know the good copy is safe:
   - `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api" --jq '.visibility, .default_branch, .web_url' 2>&1`
   - `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/MeRezaRezaei%2Fui2api/repository/commits/main" --jq '.id, .created_at, .title' 2>&1`
   Confirm whether GitLab's main is at 4ef0dfde (the expected good head) and whether GitLab is private.

REPORT BACK, terse, exactly this shape:
- GITHUB PRIVACY: the exact isPrivate and visibility values
- GITHUB LIVE HEAD: the actual sha GitHub reports; MATCHES-or-DIFFERS vs 5bb251157cbb043418df54fa3750ce2fc6b00018
- GITHUB RUNS: the run list, and for any run near 2026-09-26 its name/event/status/conclusion/headSha/runner
- GITHUB AUTOMATION SURFACE: collaborators and hooks found (or "none")
- GITLAB: visibility + main sha + whether it is 4ef0dfde
- SECURITY NOTE: is `.brain/` tracked in the local repo, and does the repo being private hold? Run `timeout -k 5 30 git ls-files .brain | head -5` and `timeout -k 5 30 git ls-files .brain | wc -l` in /home/me/Documents/projects/ui2api
- WHAT YOU COULD NOT DETERMINE (e.g. gh not authed, API rate limited)
- CONFIRMATION: state explicitly that every command you ran was read-only, that you ran NO push and NO state-modifying gh/glab call, and that you modified no files
