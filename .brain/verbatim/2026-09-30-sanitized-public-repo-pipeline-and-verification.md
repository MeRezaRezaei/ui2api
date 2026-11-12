You are an L1 agent in /home/me/Documents/projects/ui2api. You own ONE deliverable: a sanitized-history pipeline that produces a PUBLIC-safe copy of this repo, plus a private full copy. Build and VERIFY them in a sandbox. **PUSH NOTHING.** No remotes, no releases, no CI. Report numbers, not assurances.

## THE OPERATOR'S INSTRUCTION, VERBATIM

"store a private version of the full app in github then copy the git repo and remove the .brain and for first time any kind of brain from its history and push it public"

Two artifacts:
- **PRIVATE FULL** — the complete history, `.brain` and all, every original commit hash. This is the durability record: if the self-hosted GitLab VPS is deleted, this is the copy that loses nothing.
- **PUBLIC SANITIZED** — the same project, with **any kind of brain removed from its history**, safe to publish to the world.

## WHY THE OBVIOUS FILTER IS WRONG — and this is the whole reason you exist

Stripping `.brain` is NOT enough. Measured: this repo relocated the corpus INTO `.brain` on 2026-09-25 (commit `8c7c41d`, "fold: relocate verbatim corpus to .brain"). **Before that, the entire verbatim archive lived under `docs/`.**

```
docs/verbatim.md              12 commits
docs/verbatim-goals.md       126 commits   ← the goal index, the operator's own record
docs/verbatim-report.md        2 commits
docs/verbatim-coverage.md      8 commits
docs/verbatim/**               (the dated archive: folds, HANDOFF, ledger, state.json, the runner .mjs files)
```

A filter that removes only `.brain` would publish **126 commits of the goal index and the complete unedited operator transcript** to a public repository. That is unrecoverable — a public repo's history cannot be un-published, only rewritten, and forks/cache outrun the rewrite. **So the path list is the deliverable, not an afterthought. Derive it from the history, do not guess it.**

## WHAT TO BUILD

1. **A committed, auditable path list** (a plain text file in the repo, one path per line, with a header comment explaining why each entry is there). It must cover `.brain` in full AND the historical `docs/verbatim*` locations. **Derive it with a command from the actual history and show the command.** Include how you decided the boundary — e.g. did `docs/verbatim-coverage.md` count, was anything brain-ish outside those prefixes? Show the enumeration.

2. **A script** (e.g. `scripts/ci/make-public-repo.sh`) that, given a source repo, produces the sanitized copy:
   - **NEVER run `git filter-repo` against the working tree or the origin clone.** Clone to a temp dir first. filter-repo is destructive and rewrites every commit; one wrong path argument against the real repo is unrecoverable. Make this structurally impossible in the script, not just a comment.
   - Use `--paths-from-file` (the list above) so the filter is auditable and reviewable, not a hand-typed blob.
   - **Also scrub commit MESSAGES.** A commit message can carry the same material as the file it renamed. Use `--message-callback`. Enumerate which commit messages actually mention brain material and show it.
   - **Also scan for residual secrets** across the surviving blobs — `--sensitive-data-removal` or `--replace-text`. Report what it finds.
   - **Preserve the `commit-map`** from both the private-full and the public-sanitized runs, and commit them. They are the reconstruction key: I proved the two halves union back to the complete original history (587 commits → code half keeps 523, brain half keeps 140, overlap 76, union exactly 587). Without the maps that guarantee is lost.

3. **A VERIFICATION step that is the actual product.** After filtering, scan the sanitized repo and report, as counts:
   - blobs matching `.brain` or the historical verbatim paths, **across every commit, not just HEAD** — use `git rev-list --all --objects` and check every path, or filter-repo's own report;
   - commit messages matching brain markers;
   - blobs matching the literal-token formats (`ghp_`, `gho_`, `glpat-`, private-key headers) — expected 0, and prove the scanner fires on a planted sample so "0" is not a broken scanner;
   - the infrastructure addresses I measured (`185.204.197.242`, `100.100.4.100`, `192.168.1.5`) and loopback;
   - and **`data/` paths** — the captured-session vault, which must be absent from every commit.
   **Every count must be 0 for the sanitized repo, and non-zero for the private-full repo** — that contrast is what proves the filter did something and the scanner can see it. Report both columns.

4. **Prove the verification is RED-able.** Plant brain material in the sandbox source, re-run, show the verifier going red, then restore. A verifier that has only ever returned 0 is not a verifier.

## HONESTY CONSTRAINTS (binding — this is the whole task)

- **Never fabricate a count.** Every number comes from a command you ran and quoted. If you cannot scan something, say so rather than implying it is clean.
- **Do not push anything.** No remote, no release, no CI. You are building and measuring; the operator authorises the push separately.
- **Do not modify the working repo's history.** The only files you may add are the new script and the new path list (and a test). Nothing else.
- **A blind spot you must name, not paper over:** path-based filtering cannot remove brain CONTENT that lives inside a file with an innocent path — a transcript quoted in a README, a verbatim passage pasted into a source comment, an infrastructure address inside a code comment. Enumerate what class of leak path-filtering structurally cannot catch, and tell me what would be needed to catch it. This repo's own corpus quotes its own operator log inside `.brain` files, so the material does get embedded elsewhere.
- If the sanitized repo still contains something you cannot remove, **say so and stop**. Do not hand it over as clean.

## FILES

- You own: `scripts/ci/make-public-repo.sh` (new), the path-list file (new, put it next to the script), and ONE new test wired into `scripts["test:unit"]` in `package.json` **and README's unit-test file count** — this repo has two gates that fire on exactly that (GOAL 145 unwired-test, and `doc-numbers-truth` on README's count), and both have fired here before.
- You must NOT edit: `.gitlab-ci.yml`, `.github/**`, `.opencode-ci/**`, `src/**`, any existing `test/**`, `capabilities/**`, `data/**`, `.gitignore`, `.brain/**`, and the git history itself.
- Scratch under `/tmp` only, deleted before you finish. Do not leave a `.tmp-*` in the repo.
- Repo state: there is UNCOMMITTED work in the tree from other lanes (` M .gitlab-ci.yml`, ` M README.md`, ` M package.json`, `?? scripts/ci/`, `?? .gitlab/`, `?? test/brain-publication-gate.test.ts`). **Do not touch, revert, stage, or commit any of it, and do not run `git add -A`.** Other lanes are live in this worktree.
- Every command gets a real timeout. filter-repo on ~590 commits is fast (measured ~0.2s), but clone/push-scale commands need real bounds. Exit 124 is a NAMED FAILURE you report.

## DELIVER
1. The derived path list, and the command that produced it.
2. The commit-message enumeration — which messages carry brain material.
3. The **two-column verification table**: private-full vs public-sanitized, for every scan class, with real counts.
4. The RED-then-GREEN proof of the verifier.
5. The commit-map handling and why it is the reconstruction key.
6. **The blind spot you could not close**, named precisely.
7. Commands run and real output.
8. Files changed.
9. What you could NOT verify, named plainly.
