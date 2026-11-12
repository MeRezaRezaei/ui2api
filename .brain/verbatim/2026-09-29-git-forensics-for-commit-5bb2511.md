You are an L2 investigation agent in the repo /home/me/Documents/projects/ui2api. You do EXACTLY the tasks below and nothing else. You must NOT re-plan, widen scope, or do any work not asked.

HARD PROHIBITION: you are READ-ONLY with respect to BOTH git remotes. You must NEVER run: git push (any form, including --force), git commit, git add, git reset, git rebase, git checkout -B, or anything that writes to a remote. You may run read-only local git commands. NEVER modify any file in the repo.

EVERY command must be bounded with `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure — report it, do not retry in a loop. Use `timeout -k 5 30` for fast local git commands and `timeout -k 5 60` for heavier ones.

CONTEXT: local main HEAD is 4ef0dfde609dec8993d00d820238c7e18aee8598. GitHub's main is 5bb251157cbb043418df54fa3750ce2fc6b00018. merge-base is 4ba1ce37cf9e7daf1acfb6f7481bd724a5f5c909. Exactly 1 commit is reachable only from GitHub: 5bb2511. Exactly 101 commits are reachable only from local HEAD.

YOUR TASKS — answer each with EVIDENCE (the actual command output), not inference:

1. What does commit 5bb2511 actually contain? Run `git show --stat 5bb2511` and summarise which files it touches and how many commits/insertions. Also `git show --format=fuller --no-patch 5bb2511` for the full author/committer/date metadata.

2. Is there an EQUIVALENT local commit? Local history has 101 commits after the merge base. Search local history for a "GOAL 139" commit: `git log --format='%H %ad %an %s' --date=iso --all | grep -i 'GOAL 139'`. If a local commit claims to be GOAL 139, compare: does it touch the same files as 5bb2511? Do they have the same patch-id? Compute patch-ids with:
   `git show 5bb2511 | git patch-id --stable`
   and for the candidate local commit(s): `git show <sha> | git patch-id --stable`
   Report whether the patch-ids MATCH (meaning 5bb2511 is an amended/superseded version of a commit that IS in local history) or DIFFER (meaning it is genuinely unique content).

3. Is 5bb2511 recoverable from any local ref? Check: `git reflog --all | head -50`, `git stash list`, `git branch -a --contains 5bb2511`, `git tag --contains 5bb2511`. Also check for dangling objects: `git fsck --lost-found --no-progress 2>&1 | head -30` (read-only, does NOT modify anything — but if unsure, skip fsck and say so).

4. What files does 5bb2511 change that local HEAD does NOT have? Run `git diff --stat 5bb2511 HEAD | tail -40` and interpret: is 5bb2511's content already present in HEAD (i.e. superseded by a later commit), or does it contain work HEAD never got?

5. `git log --format='%H %ad %s' --date=iso 4ba1ce3..HEAD | tail -20` — list the 20 commits immediately AFTER the merge base on the local line, so we can see what local did right after 4ba1ce3 versus what GitHub's 5bb2511 did.

REPORT BACK, terse, in exactly this shape:
- 5bb2511 CONTENT: files touched, insertions/deletions, author/committer/date
- EQUIVALENT LOCAL COMMIT: yes/no; if yes, the sha + whether patch-ids match or differ; if no, state that plainly
- RECOVERABLE LOCALLY: yes/no + which ref/reflog/stash/branch contains it
- UNIQUE CONTENT: does 5bb2511 contain anything HEAD does not? name the files/lines
- LOCAL LINE RIGHT AFTER MERGE-BASE: the 20 commits listed
- WHAT YOU COULD NOT DETERMINE
- CONFIRMATION: state explicitly that you ran NO write command against either remote and no file modifications

Do not speculate about CAUSE (what pushed it) — that is a different agent's job. Only report git-forensics facts.
