You are an L2 read-only investigator in the repo /home/me/Documents/projects/ui2api. ONE job: enumerate EVERY writer that can write to the GitHub repository `MeRezaRezaei/ui2api` (the PUBLIC, SANITIZED destination), and prove which writers can and cannot reach it.

## HARD CONSTRAINTS (binding)
- READ-ONLY on everything remote. Do NOT push, do NOT change any GitHub repo setting, do NOT edit CI config files, do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. You are an INVESTIGATOR: report the exact edit needed if you find a hole, but DO NOT MAKE IT.
- Do NOT run `git add`, `git commit`, `git push`, `git checkout`, `git stash`, `git reset`.
- Every remote-touching or network command bounded: `timeout -k 30 90`. Exit 124 is a NAMED FAILURE to report, never silently retried.
- NEVER print secret material. `GH_TOKEN` / `GITLAB_TOKEN` / `CI_JOB_TOKEN` are MASKED — reference the variable NAMES only, never their values. If any file or remote URL embeds a credential, redact it in your report (write `<redacted>`).
- Do NOT claim anything you did not measure. Quote real command output.

## WHAT TO INVESTIGATE
1. Read `.gitlab-ci.yml` and everything under `.gitlab/` (if it exists) and `.github/workflows/` (if it exists). Identify EVERY job that pushes or publishes to GitHub.
2. For EACH such job, determine the EXACT target repository. Specifically confirm or refute: does the `github_release` job publish to `$GITHUB_FULL_REPO` and NOT to the public/sanitized destination? Quote the lines that prove it, and quote the value/definition of `$GITHUB_FULL_REPO` and any other GitHub repo variables (e.g. `$GITHUB_PUBLIC_REPO`, `GITHUB_REPO`, `CI_PROJECT_PATH`). State clearly which repo path each job targets.
3. Read `scripts/ci/make-public-repo.sh` in full. It is the SANITIZER — the only thing that should legitimately write to the public destination. Determine: does it PUSH, or does it only BUILD A LOCAL TREE / create a bundle / print instructions? If it pushes, to which remote and which repo path? This distinction is the crux of the question.
4. Search the whole repo for anything else that references the GitHub public repo path (`MeRezaRezaei/ui2api` as a github.com target) or performs a GitHub push. Use grep across `.gitlab-ci.yml`, `.gitlab/`, `.github/`, `scripts/`, `package.json`, and any docs. For each hit, classify it as: (a) a real push/publish writer, (b) a read-only reference, (c) documentation/prose. Be exhaustive — a missed writer is the failure mode.
5. Check whether any script uses `gh` CLI or the GitHub API to push. Note `gh` commands if present.
6. Check the local git remote configuration (`git remote -v`, `git config --get-all remote.origin.pushurl`) and confirm whether ANY remote configured in this repo can push to github.com.

## WHY IT MATTERS
Earlier today a direct `git push origin` wrote the FULL private corpus (including `.brain/`) into the public GitHub repo — a serious incident. The push URL was since removed so `origin` now fetches from GitHub but PUSHES to GitLab. We must prove no OTHER path can still reach the public destination, because that repo is now public.

## DELIVER (be precise, quote real output)
1. A WRITER INVENTORY TABLE: writer name (job/script) | target repo path | push mechanism | verdict: CAN or CANNOT write to the public GitHub destination. One row per writer, no rows omitted.
2. Direct answer: can anything other than the sanitizer write to the public GitHub repo? Name each path or state plainly "no other path found", and say what you grepped to be confident.
3. The sanitizer's exact behaviour: does `scripts/ci/make-public-repo.sh` push, or not? Quote the decisive lines.
4. The `$GITHUB_FULL_REPO` and sibling variable definitions, quoted.
5. Any HOLE or risk you found, named explicitly, with the exact edit that would close it (describe it — DO NOT make it).
6. What you could NOT determine, named plainly.

Do not pad. Quote real output and real file lines with file:line references.
