You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE deliverable: reconcile `test/credential-leak-gate.test.ts` with the operator's decided contract. One file. Do NOT expand scope, do NOT spawn subagents.

**A previous lane at this exact task died mid-edit and left a file that did not parse; I reverted it, so the file is back at its committed state (6 pass / 0 fail / 1 skipped). Its work is gone but its DESIGN was good, and I am handing it to you below so you do not have to rediscover it. Do not try to recover the file.**

## THE CONTRADICTION

The operator has DECIDED this topology (recorded in `.brain/verbatim-goals.md`, GOAL 164/173, and in `.gitlab-ci.yml`):

- `MeRezaRezaei/ui2api` — the PUBLIC code repo. `.brain` is NOT tracked in it. The public copy is produced by `scripts/ci/make-public-repo.sh`, which strips the corpus from HISTORY via `git filter-repo --invert-paths`, NOT via .gitignore.
- `MeRezaRezaei/ui2api-full` — the PRIVATE FULL copy: complete history, `.brain` TRACKED, every original hash.
- `MeRezaRezaei/operator-brain` — a dedicated PRIVATE shared brain repo.

But `test/credential-leak-gate.test.ts` has a LIVE half (opt-in via `UI2API_GH_LIVE=1`) asserting the OLD rule: *a public repo must gitignore `.brain`*. That is now unsatisfiable by the decided design, so it either fails forever or gets disabled — **and a gate that cannot be satisfied is worse than no gate, because it teaches people to ignore red.**

## THE DESIGN THE PREVIOUS LANE REACHED (reuse it, it is sound)

1. **The repo names must be ENV-OVERRIDABLE, not hardcoded.** They already live in GitLab CI variables (`GITHUB_REPO` / `GITHUB_FULL_REPO` / `GITHUB_BRAIN_REPO`). A second hardcoded copy of a CI variable is a value that drifts silently — the same "one predicate, two lists" rot that a previous rewrite of this very file removed. So: `process.env.UI2API_PUBLIC_DEST_REPO ?? "MeRezaRezaei/ui2api"` and the same shape for the other two.
2. **REUSE the corpus path list AS DATA, do not re-type it.** Read `scripts/ci/public-repo-paths.txt` — it is the file actually fed to `git filter-repo --paths-from-file`, so it IS the whole path-based filter. Re-typing its entries creates a second list that can disagree with the one that actually strips history. Note it already includes brain material under INNOCENT paths (`VERBATIM.md`, `raw/VERBATIM-RAW.md`, two `docs/handoffs/2026-09-20-*` files), which is exactly why a `.brain*` name glob would be a weaker probe.
3. **The replacement property should be CONTAINMENT AT EVERY COMMIT, not at the tip.** Containment at every commit strictly implies the old tip-level property, and it also catches the case the old rule could not see at all: a repo clean at the tip and dirty 200 commits back — which is precisely the shape of a filter-repo run with the wrong flag (and this repo has already had exactly that bug: `--invert-paths` was missing, inverting the whole filter).
4. **The gitignore rule is NOT simply deleted** — decide and justify. It remains a genuine additional defence for the PUBLIC DESTINATION repo specifically (a public repo should ALSO not track `.brain`), it just must not be asserted about THIS repo, where `.brain` is correctly tracked. So scope it to the destination repo, not to the working repo.

## YOUR JOB

1. Read the file's live half and state precisely what it asserts today and what it would do on a public repo.
2. Implement the new contract per points 1-4 above. The gate should be able to report, for the destination repo, one of: private (corpus may travel) / public-and-clean (verified zero across every commit) / public-and-dirty (FAIL, with the count and the offending commit).
3. **Prove it RED-able.** Show it going red on a planted violation and green after. A live gate that has never been red is a pin nobody reads.
4. Keep the offline half working — it currently owns the "no tracked data/ paths" and the corpus-census checks, and `test/brain-publication-gate.test.ts` deliberately CROSS-CHECKS the vault property as a one-line reference to this file as its owner. **Do not delete or duplicate that.**

## HONESTY CONSTRAINTS (binding)

- **Do not weaken the gate to make it pass.** If the new contract is harder to satisfy than the old, that is the point.
- **Never fabricate a network result.** The live half needs a real GitHub API call. If you cannot make one, say so and pin the logic hermetically — a test that pretends to have called the API and asserts on a fixture proves nothing about the API. Say plainly in your report which parts are hermetic and which need the network.
- A class you accept must be **printed with its count**, not silently dropped.

## FILES

- You own: `test/credential-leak-gate.test.ts`. ONE FILE. Do not add files (that would require package.json + README count changes).
- You must NOT edit: `test/brain-publication-gate.test.ts` (it already implements the decided contract — read it and MATCH it, do not fork it), `scripts/ci/make-public-repo.sh`, `scripts/ci/public-repo-paths.txt`, `.gitlab-ci.yml`, `package.json`, `README.md`, `src/**`, `capabilities/**`, `data/**`, `.gitignore`, and `.brain/**`.
- **STRUCTURAL WARNING from the previous lane's crash:** its edits landed inside an unclosed block and the file stopped parsing. After every edit, run the file's own test before moving on, so a syntax break is caught in one step rather than at the end.
- Repo state: committed at 4d29d23, tree clean. A pipeline is running and other work may land. Do NOT `git add -A`, do NOT commit, do NOT `git checkout`/`git stash` anything you did not write. Leave work in the tree and report the exact file list.
- Every command bounded: `timeout -k 5 200`. Exit 124 is a NAMED FAILURE you report.

## DELIVER
1. What the live half asserts today, quoted, and what it would do on a public repo.
2. The new contract, and why it is STRONGER than the old rule rather than a loosening.
3. The three outcomes and how each is decided.
4. Your RED-then-GREEN proof, quoted.
5. Whether you kept the gitignore rule and on what grounds.
6. Which parts are hermetic and which need the network, stated plainly.
7. Commands run and real output (`# pass`, `# fail`).
8. Files changed.
9. What you could NOT prove, named plainly.
