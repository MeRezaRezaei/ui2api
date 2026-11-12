You are an L1 agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE deliverable: a GitLab CI job that publishes an immutable build artifact to a GitHub Release, and only when every gate has passed. Do not touch any other file. Do not spawn subagents. Work fast and edit early — read only what you need.

## WHY THIS JOB EXISTS

The operator's direction: GitLab is the CI/CD actor, GitHub is long-term storage and the release surface, and the whole reason is that the self-hosted GitLab VPS may be deleted — so the code AND a durable, deployable record must survive on GitHub. Right now `.gitlab-ci.yml` has `build` → `verify` → `deploy`, and `deploy` installs from the CI workspace. There is no artifact and no GitHub Release, so if the VPS dies there is no record of what was deployed.

## THE CONTRACT — build to exactly this, do not invent a different shape

A second lane is building the consumer of this artifact. It will rely on these names exactly.

- **Release tag:** `build-<short sha>` e.g. `build-b51e290`. Immutable, one per green main build. Never a moving tag — a tag that moves cannot answer "what was deployed on Tuesday".
- **Release name:** `ui2api build <full sha>`
- **Single asset:** `ui2api-<short sha>.tar.gz`
- **Asset contents — exactly these, nothing else:**
  - `dist/` — the compiled output that actually runs
  - `capabilities/` — manifests, profiles, recipes, session locks
  - `scripts/ops/deploy.sh`
  - `package.json`, `package-lock.json`
- **Asset MUST EXCLUDE, and this is the security requirement:** `node_modules/`, `data/`, `wigolo/`, `.git/`, `.npm/`, `.opencode-ci/`, `.gitlab/`
  - `data/` is the captured-session vault — REAL login state for REAL accounts. It is already gitignored (verified: 0 tracked files) and it must never enter an artifact either. A leak here is the one failure this project cannot undo.
  - **Prove the exclusion**, do not assert it: after building the tarball, list its contents and assert `data/`, `node_modules/`, `.git/` are absent. A tar command that silently includes a prefix is a real, easy failure.
- **`RELEASE-MANIFEST.json` at the archive root**, with: `gitSha`, `gitShortSha`, `pipelineId`, `pipelineUrl`, `nodeVersion`, `builtAt` (ISO), and `files: [{path, sha256, bytes}]` for every file in the archive.
- **Precondition:** the job runs only when `verify` has succeeded. Use `needs: ["verify"]`. A red suite must never produce a release.
- **Trigger:** `rules: if: $CI_COMMIT_BRANCH == "main"` — same shape as the existing `deploy` job.

## SECURITY — read this twice

- Use `GH_TOKEN` from the `agent-write` environment (the kit's `mirror_to_github` job shows the pattern: `environment: {name: agent-write, action: prepare}`). Any job using the write secrets MUST declare that environment or it silently runs with no credentials.
- Never echo the token. Never write it into a file that ships. Never print it in a URL that lands in a log.
- **GitHub is a git remote here, not an API.** The kit's mirror uses `git push` with an explicit refspec and NO force. For a release you need the GitHub API or `gh`; note that `gh` is NOT installed in every image (the kit's comment says `gh` is only in the node agent image, not `php:8.3-cli`). Pick an image and install what you need, and assert it is there, the way the kit does for `jq`.
- If `GH_TOKEN` is absent the job should **skip loudly and explicitly** (like the kit's `MIRROR-SKIP: no GH_TOKEN`), not fail silently and not pretend it published.

## PROVENANCE IS THE POINT

A release nobody can trace is a release nobody can restore. The manifest must carry the pipeline id and the full sha, and those must be read from the CI environment — never typed. After publishing, **verify**: query the release back and confirm the tag, the asset name and the asset's sha256 match what you built. Report that verification; a publish you did not read back is not a publish.

## HONESTY CONSTRAINTS (binding)

- **Never fabricate a publish.** If the token is missing, the API errors, or the release exists already, report that plainly. Do not report a release URL you did not observe.
- **Do not weaken the exclusion list** to make a job pass. If `data/` cannot be excluded, the job does not ship.
- If a green build produces no release, say so — do not paper over it.

## FILES

- You own: `.gitlab-ci.yml` (ADD one new job block — do not restructure or reorder existing jobs), and any new script under `scripts/ci/` that the job calls. Put real logic in a script; keep the YAML thin and readable.
- You must NOT edit: `.opencode-ci/**`, `.github/**`, `src/**`, `test/**`, `capabilities/**`, `data/**`, `scripts/ops/deploy.sh`, and the existing `build`/`verify`/`deploy` job blocks.
- If you add a NEW script that the suite might need to know about, check whether this repo has a gate that enumerates CI scripts — read `.gitlab-ci.yml` and `test/gate-wiring.test.ts` and follow whatever convention already exists.
- **Every command gets a real timeout.** `timeout -k 10 900` for anything slow. Exit 124 is a NAMED FAILURE you report.
- Repo state: committed at `b51e290`, tree clean except for what you write. Do NOT `git add -A`, do NOT commit — leave the work in the tree and report the exact file list.
- You MAY dry-run the packaging script locally (build the tarball, inspect its contents, delete it) — that is how you prove the exclusions. You may NOT create a real GitHub Release; there is no token available to you and there should not be.

## DELIVER
1. The job block you added, and where it sits in the stage/dependency chain.
2. The exact tar contents you produced locally, with the exclusion assertions quoted.
3. The `RELEASE-MANIFEST.json` shape, with a real example from your local dry run.
4. What happens with no `GH_TOKEN`, and what happens when the release already exists.
5. The read-back verification you designed, and what it would print.
6. Commands run and real output.
7. Files changed.
8. What you could NOT verify, named plainly — especially anything needing a real token.
