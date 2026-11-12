You are a CHILD AGENT at level L3. You do EXACTLY the narrow empirical task below and nothing else. You must NOT widen scope, must NOT re-plan, must NOT spawn further subagents.

## CHILD LEVEL CONTRACT (L3)
You OWES: running the sandbox experiments below and reporting measured results with literal command output.
You MUST NOT: edit any file inside /home/me/Documents/projects/ui2api (read-only there, and you do not even need to read it much); run `git add`/`git commit`/`git push` anywhere; `git checkout`/`git stash` anything; restructure or "improve" anything; propose documentation; fix bugs you notice elsewhere. Report problems, do not fix them.

## HARD CONSTRAINTS
- Every command must be wrapped: `timeout -k 5 <secs> <cmd>`. Pick <secs> realistically (clone of ~600 commits: 300s; filter-repo on it: 600s; small ops: 30s).
- Exit code 124 is a NAMED FAILURE. Report it as such; never retry it in a silent loop.
- NEVER print secret material. Do not print file contents from .brain/ (it is the operator's private corpus). If a command would dump it, pipe through a filter or count only.
- All scratch work goes under /tmp/codeg-acp/211710-e0a5a40f/ (create subdirs under it). Never write into the ui2api repo.
- Do NOT modify the ui2api working tree at all. You may READ files there.

## CONTEXT YOU NEED
The repo /home/me/Documents/projects/ui2api publishes two halves of its git history:
- `private-full` = untouched full history (byte-identical source)
- `public-sanitized` = the same history rewritten by `git filter-repo --invert-paths` to delete brain-corpus paths, plus a `--message-callback` and a `--replace-text` rules file.

`git filter-repo` writes `.git/filter-repo/commit-map` whose format I have ALREADY ESTABLISHED EMPIRICALLY — take this as given, do not re-derive it:
```
old                                      new
<old-sha> <new-sha>
<old-sha> <new-sha>
...
```
Column 0 = OLD = the pre-rewrite (private-full / original) SHA. Column 1 = NEW = the post-rewrite (public-sanitized) SHA. A commit that became EMPTY (all its content removed) is PRUNED and its NEW column is `0000000000000000000000000000000000000000` (filter-repo's `deleted_hash`). A commit that was untouched maps to ITSELF. There is a header line `old ... new` (padded).

The script is `scripts/ci/make-public-repo.sh` (read it if useful). The filter flags in force are at roughly lines 291-297.

## YOUR TASK — answer these questions with MEASURED evidence, not reasoning

### Q1 — Does the map actually let you relate a sanitized commit back to the original?
Build a real sandbox that reproduces the split on the real repo, then PROVE the correspondence works for a *named, specific* commit. Suggested approach (adapt as needed):
1. `git clone --no-hardlinks --mirror /home/me/Documents/projects/ui2api /tmp/codeg-acp/.../priv` and the same to `.../pub`.
2. Copy `scripts/ci/public-repo-paths.txt` out, run the same `git filter-repo --force --invert-paths --paths-from-file <file> --message-callback <...> --replace-text <...>` on `pub`. You MAY simplify by omitting `--message-callback`/`--replace-text` IF that changes nothing about the *structural* question (Q1/Q2 are about path-filter correspondence) — but if you omit them, SAY SO explicitly and note that the real script includes them, which will change SHAs.
3. Compare `priv`'s `git rev-list --all` against the OLD column of the map, and against the NEW column. Report exact counts: total source commits, map row count (excluding header), rows with NEW == 0*40 (pruned), rows where NEW == OLD (unchanged), rows where NEW != OLD and NEW != 0 (rewritten).
4. Pick 3 commits: (a) one that survived unchanged, (b) one that was rewritten, (c) one that was pruned. For each, report the OLD sha, the NEW sha (or the zero), and PROVE the correspondence is real — for (a) and (b) by showing that the sanitized commit's tree/message really does correspond to the original (e.g. `git log -1 --format='%H %s'` on both sides and diff the non-brain file lists), NOT merely that a row exists.
5. CRITICAL: check whether the pruned commits (NEW = 0*40) are actually reachable in `priv` but ABSENT from `pub`. Report whether they are truly gone from the public history or merely rewritten. This is load-bearing.

### Q2 — What is the minimal viable RECONSTRUCTION procedure?
The operator's stated requirement (verbatim) is: "they should have same ancestor to let us later on make the full repo again".
Determine, by experiment, what actually has to be done to get the full original content back on top of the sanitized history. Specifically test and report on:
- (a) Does the map ALONE restore content? (No — but prove it, don't assert it.)
- (b) Is `private-full` (or any copy of the original) required to recover the pruned/brain content? Report what happens if you only have `pub` + the map.
- (c) `git filter-repo` has an `--commit-callback` that can read the old commit map. Draft the MINIMAL working reconstruction: a filter-repo run over a fresh clone of the SANITIZED repo that, for each sanitized commit, looks up the ORIGINAL commit (from the original repo, which must be present locally) and restores the removed paths' blobs/trees. Actually TRY to make this work on your sandbox and report the exact working invocation, or report precisely where it fails and why.
  - Note filter-repo docs say the commit callback can do `commit.file_changes` manipulation, and that `--commit-callback` gives you `commit` (a Commit object) with `.original_id`, `.id`, and you can call `commit.file_changes.add(path, ...)`. Also there is a documented pattern using `commit.unchanged_tree` / reading from the original repo. Explore honestly and report what you find. If a full tree-restore is impractical, report the SIMPLEST correct thing that IS possible and be honest that it is partial.
- (d) Alternative simpler procedure: since the public repo has a rewritten history and the private repo has the original, is the honest answer simply "keep both and use the map as a cross-reference index"? Test whether `git replace` + `git filter-repo` can interleave, or whether the practical reconstruction is: for each row OLD->NEW where NEW!=0, cherry-pick/apply the brain-path diffs from OLD onto NEW. Measure whether that is feasible and what it costs. Be concrete.

### Q3 — Verify the version claim
`git filter-repo` reports a version. On this box `git filter-repo --version` prints `31ebad4c8fb3`. Determine:
- How the version is derived and whether it is pinnable (check `pip3 index versions git-filter-repo` or `pip3 download` — but ONLY if you have network; if you have NO network, say so plainly and report that Q3 could not be answered empirically).
- Whether re-running filter-repo TWICE with the SAME version on the SAME input produces byte-identical NEW shas (this is the "regenerable byte-identically" claim). MEASURE IT: run it twice, diff the two maps.
- Whether the map rows are stable across the two runs.

## DELIVERABLE — report back, in this exact shape:
1. **Q1 answer** with the measured counts and the 3 worked commit examples (old sha, new sha, and the evidence the correspondence is real).
2. **Q2 answer**: for (a),(b),(c),(d) — what works, the exact command, and what fails. Include the exact working reconstruction invocation if you got one.
3. **Q3 answer**: measured, or an explicit statement that it could not be measured and why.
4. **A list of every command you ran** with its exit code, so the parent can re-run them.
5. **Anything you could NOT prove**, named plainly. Do not paper over gaps.

Be rigorous and honest. A negative result reported clearly is MORE valuable here than a positive result you are not sure of.
