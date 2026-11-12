You are an L3 lane in /home/me/Documents/projects/ui2api. ONE narrow job: establish, with evidence, whether the artifact uploaded by the `github_release` CI job is REDUNDANT — i.e. whether the same information already exists durably somewhere else. You may NOT spawn subagents. You may NOT run `git add`, `git commit`, `git push`, `git checkout`, or `git stash`. You may NOT edit any file. READ ONLY. Every shell command must be bounded: `timeout -k 15 <secs> <cmd>`. Exit 124 is a named failure — report it, never retry silently. NEVER print a secret or a credential embedded in a URL (redact tokens).

BACKGROUND: `.gitlab-ci.yml` job `github_release` (read it, around line 217) runs `./scripts/ci/package-release.sh --out .release` then `./scripts/ci/publish-github-release.sh .release/release.env "$GITHUB_FULL_REPO"`, then declares:
    artifacts:
      paths: [.release/]
      expire_in: 30 days
`.release/` holds ~1 MB: a release tarball plus RELEASE-MANIFEST.json plus release.env. The job log on success prints `RELEASE-OK: build-<shortsha> verified at https://github.com/MeRezaRezaei/ui2api-full/releases/tag/...`.

ANSWER THESE FOUR QUESTIONS, each with a quoted command output or a quoted file line as evidence:

1. Is the tarball published as a GitHub release ASSET, and is its SHA/size VERIFIED after upload? Read `scripts/ci/publish-github-release.sh` and `scripts/ci/package-release.sh` in full. Quote the exact read-back verification code (lines + what they assert: size? sha256? tag?). Does the read-back happen BEFORE the GitLab artifacts post-step (i.e. is the GitLab artifact ever the only copy if GitHub upload silently half-worked)?

2. Can you CONFIRM from the live world that the asset actually exists? Use the `gh` CLI if it is authenticated (try `timeout -k 15 45 gh release list --repo MeRezaRezaei/ui2api-full --limit 5` and `gh release view <tag> --repo MeRezaRezaei/ui2api-full --json tagName,assets`). If gh is not authenticated or not installed, say so plainly — do NOT fabricate. The most recent CI-verified release tag is `build-83380f7f` (pipeline 1121) and HEAD is around `b314424`. Report what you actually observed. Do NOT create, edit, or delete any release.

3. What EXACTLY is inside `.release/` — enumerate every file the packaging script produces, with its role. Which of those files are recoverable from somewhere else (e.g. derivable by re-running the packaging script from the same commit; or present in the GitHub release body/asset) and which would be lost if the GitLab artifact never uploaded? Be specific: is `release.env` reproduced by the publish script itself, and is `RELEASE-MANIFEST.json` committed anywhere in the repo?

4. Is the GitLab artifact load-bearing for anything? Search the repo (docs/, scripts/, .gitlab-ci.yml, AGENTS.md, README.md) for any place that DOWNLOADS or CONSUMES the `github_release` job's artifacts — e.g. a later job with `dependencies: [github_release]`, or documentation that tells a human to fetch artifacts from the GitLab UI, or a recovery procedure that depends on `.release/` surviving. Quote what you find. If nothing consumes it, say that plainly — that is the key finding.

CONSTRAINTS: do not edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, `README.md` or anything else (you are read-only). Do not modify any GitHub or GitLab repository setting, visibility, or content. Do not retry/cancel/re-trigger any pipeline.

DELIVER a compact report: the four answers, each with quoted evidence, plus an explicit verdict line "GITHUB_RELEASE ARTIFACT REDUNDANT: yes/no/partly" with the reason. Name plainly anything you could NOT determine.
