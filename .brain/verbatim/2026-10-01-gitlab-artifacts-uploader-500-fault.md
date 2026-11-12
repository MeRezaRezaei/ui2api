You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a GitLab INFRASTRUCTURE fault that reddens jobs whose real work has already succeeded and self-verified. You may nest subagents. Do not work on other goals.

## THE FAULT, MEASURED

`github_release` and `public_mirror` have failed on several pipelines AFTER their real work succeeded and self-verified. From `github_release`:

    attempt 1: 1019579 bytes (GitHub reports 1019579)
    RELEASE-OK: build-83380f7f verified at https://github.com/MeRezaRezaei/ui2api-full/releases/tag/...
    ...
    FATAL: received: 500 Internal Server Error. Request failed with code: InternalError
    FATAL: upload failed with no response from coordinator
    ERROR: Job failed: exit code 1

Attribution over the last 20 pipelines, computed by classifying each failed job's trace:

    JOB                  CAUSE                                            N
    github_release       artifacts-uploader 500 (after the work succeeded)  5
    public_mirror        artifacts-uploader 500 (after the work succeeded)  4
    verify               REAL: a test failed                                4
    verify               browser could not load (env)                       2

So **9 of 13 failures are GitLab's own artifacts uploader 500ing after the job's work was done and verified.** The other 4 were real (mine, now fixed).

Read CI state with (every command bounded `timeout -k 15 <secs>`):

    export GITLAB_HOST=gitlab.pubg-sell.ir
    glab api "projects/5/pipelines?per_page=20"
    glab api "projects/5/pipelines/<id>/jobs"
    glab api "projects/5/jobs/<id>"          # failure_reason, duration
    glab api "projects/5/jobs/<id>/trace" | sed 's/\x1b\[[0-9;]*m//g'
    glab api "projects/5/runners"

Config is `.gitlab-ci.yml` — the `artifacts:` and `cache:` blocks of `github_release` and `public_mirror`.

## THE DECISION YOU OWN

GitLab does not offer `allow_failure` for the artifacts post-step, so the options that actually exist are:

(a) **drop the `artifacts:` block** from these jobs,
(b) move the artifact into a SEPARATE job with `allow_failure: true` (note: this needs the files to cross a job boundary, which itself uses artifacts — assess whether that is even possible before recommending it),
(c) reduce what is uploaded,
(d) accept the red as an honest signal of a broken GitLab,
(e) something better you find.

**Do not remove a gate to make a pipeline green.** If a job's failure is load-bearing for a safety decision, say so and recommend keeping it red. Specifically assess: is `public_mirror`'s red load-bearing for the PUBLICATION DECISION, and is `github_release`'s red load-bearing for the DURABILITY CLAIM? Consider what a human reads when they see a red `github_release` and whether `RELEASE-OK` earlier in the same log is enough, or whether the red is actively misleading.

Before recommending (a) or (c), establish **whether the artifact is redundant** — i.e. does the same information exist durably elsewhere?
- `github_release` uploads `.release/` (a ~1 MB tarball). The SAME tarball is published as a GitHub release ASSET and its SHA is verified. Check that.
- `public_mirror` uploads `.mirror/maps/` (commit maps). Check whether those maps are recoverable from the private full backup or regenerable, and whether the commit-map matters for reconstructing the sanitized history.

**Recommend, with the risk of each option named.** I will act on your recommendation.

## ALSO WORTH A DECISION

The `verify` job's browser failures: `error while loading shared libraries: libnspr4.so` because the CI container's apt cannot verify Debian signatures, so `playwright install-deps` installs nothing. The integration suite now SKIPS loudly in that case (by design — it prints what it did not verify). But the underlying runner-image problem is unfixed, and a skip that is permanently taken is not coverage. **Establish whether it is still occurring** (the most recent pipelines showed `INTEGRATION OK`, so it may have cleared) and recommend whether the skip should stay, and what would make the browser half real again. Note `UI2API_POOL_MIN`/env are out of scope; you are diagnosing, not changing the image.

## CONSTRAINTS (binding)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree.
- **Do NOT push to, or change the settings or visibility of, any GitHub or GitLab repository.** Do not retry, cancel, or re-trigger any pipeline.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit and I will apply it — for `.gitlab-ci.yml` give me exact YAML.
- Never print a secret. `GH_TOKEN`/`GITLAB_TOKEN` are masked; reference names only, and redact any credential embedded in a URL.
- Every command bounded `timeout -k 15 <secs>`; exit 124 is a NAMED FAILURE.
- **Do not claim a rate you did not measure.** Give the sample size and the window.

## DELIVER
1. The measured attribution, with sample size and window, and whether the fault is still occurring now.
2. For each of the two jobs: is the artifact REDUNDANT, with the evidence.
3. Your RECOMMENDATION with the risk of each option named, and specifically whether any of these reds is load-bearing for a safety decision.
4. The browser/skip finding: still occurring or not, and what would make the browser half real.
5. The exact YAML for `.gitlab-ci.yml` if your recommendation needs it — do not apply it.
6. What you could NOT determine, named plainly.
