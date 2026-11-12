You are an L2 investigation agent in the repo /home/me/Documents/projects/ui2api. You do EXACTLY the tasks below and nothing else. You must NOT re-plan, widen scope, or start any work not asked.

HARD PROHIBITION: you are READ-ONLY with respect to BOTH git remotes. You must NEVER run: `git push` (any form, including --force), `git commit`, `git add`, `git reset`, `git rebase`, `git checkout -B`, `git fetch --prune` with any write side effect, or anything that writes to a remote. You may run read-only git commands and grep. You must NOT modify, create, or delete any file in the repo. Note `git fsck --lost-found` WRITES a lost-found dir — do NOT use it; use `git fsck --no-progress --unreachable` instead (read-only).

EVERY command must be bounded: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure — report it, never retry in a loop. Use `timeout -k 5 30` for greps, `timeout -k 5 60` for git history or network.

CONTEXT (established already, do not re-derive): GitHub's main is 5bb251157cbb043418df54fa3750ce2fc6b00018 dated 2026-09-26 19:51:38 +0200, subject "GOAL 139: the arg contract moves INTO the package (161/161 derived from the runners that read them) + a self-sufficient /registry contract block". Local HEAD is 4ef0dfde (GOAL 156, 2026-09-29). merge-base is 4ba1ce37. GitHub is 1 commit ahead, 101 behind. That single commit 5bb2511 IS reachable only from GitHub.

YOUR TASK — find the cause of that force-push to GitHub. Answer with EVIDENCE. Report "found nothing" as a real, valuable result — do NOT invent a cause.

1. Repo-level push mechanisms. Grep the whole repo (EXCLUDE .git/, node_modules/, data/, graphify-out/) for anything that could push or force-push to GitHub. Run each search with a timeout, e.g.:
   - grep -rn --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=data -E 'git[[:space:]]+push|push[[:space:]]+--force|--force-with-lease|\+refs/|git push -f' .
   - Pay SPECIAL attention to: `scripts/` (any deploy/ops/sync/release script), `docs/` (especially docs/GIT_WIRING.md), `Makefile`, `package.json` scripts, any `*.sh`, any CI config (`.github/workflows/*.yml`, `.gitlab-ci.yml`), and any systemd unit or cron definition committed in the repo.
   - For every hit, report file:line and quote the actual line. Classify each as: SAFE (e.g. `--force-with-lease`, or a push to gitlab only, or docs prose describing a command a human would type) vs DANGEROUS (an actual automated `git push --force` / `+refs/heads/main` that would reset the remote).

2. GitHub Actions workflows. List `.github/workflows/` and for EVERY workflow file report: its name, its `on:` triggers, and whether it contains ANY step that writes to a remote (git push, or an action that could, e.g. a deploy action with push semantics, or `stefanzweifel/git-auto-commit-action`, or anything invoking a script from scripts/). Quote the steps. I specifically need to know whether the single workflow `.github/workflows/ci.yml` contains any push step — verify by reading the file, and state plainly "no push step" if so.

3. Host-level automation on THIS machine. These are read-only, run each with a timeout:
   - `timeout -k 5 30 crontab -l 2>&1`
   - `timeout -k 5 30 crontab -l -u ui2api 2>&1`
   - `timeout -k 5 30 systemctl list-timers --all --no-pager 2>&1 | head -40`
   - `timeout -k 5 30 systemctl --user list-timers --all --no-pager 2>&1 | head -40`
   - `timeout -k 5 30 ls -la /etc/cron.d/ /etc/cron.daily/ /etc/cron.hourly/ 2>&1`
   - Look for any timer/unit whose ExecStart pushes to github (check `systemctl list-units`/unit files under /etc/systemd/system for ui2api-* units and any *git* or *sync* units).
   Report what exists. If there is no timer/cron that touches git, say that plainly.

4. Shell/editor history and gh automation — READ ONLY, best effort, and SKIP anything that would expose a secret (never print a token; if a line contains a token, redact it as <REDACTED>):
   - `timeout -k 5 30 grep -nE 'git push' ~/.bash_history 2>&1 | tail -30` (note: if this file does not exist, say so)
   - `timeout -k 5 30 grep -nE 'git push|--force' ~/.zsh_history 2>&1 | tail -30` (if exists)
   - `timeout -k 5 30 ls -la ~/.config/gh/ 2>&1` and report hosts.yml contents (redact the oauth_token value).
   - Do NOT attempt any network write.

5. GitHub-side: check whether GitHub Actions could have done it, read-only. `timeout -k 5 60 gh run list --repo MeRezaRezaei/ui2api --limit 15 2>&1`. If `gh` is not installed or not authed, report that as a result. Do NOT run anything that triggers a run.

REPORT BACK, terse, exactly this shape:
- AUTOMATED PUSHERS FOUND IN REPO: file:line + quoted line + SAFE/DANGEROUS classification (or "none found")
- GITHUB ACTIONS: every workflow file, its triggers, and the explicit statement of whether ANY push step exists
- HOST TIMERS / CRON: what exists, and explicitly whether any of it touches git
- SHELL HISTORY: what push commands appear (with file + evidence), or "no history file / nothing found"
- GH CONFIG: hosts configured, token redacted
- GH RUNS: the run list, or "gh unavailable/unauthed"
- YOUR VERDICT ON CAUSE: script / workflow / timer / operator / UNKNOWN — and for UNKNOWN, the exhaustive list of what you RULED OUT and the exact command that ruled it out
- CONFIRMATION: state explicitly that you ran NO write command against either remote and modified no files
