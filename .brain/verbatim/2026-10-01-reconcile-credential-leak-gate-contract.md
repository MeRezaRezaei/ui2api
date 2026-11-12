You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE deliverable: reconcile `test/credential-leak-gate.test.ts` with the operator's decided contract. Do NOT expand scope, do NOT spawn subagents. Act early.

## THE CONTRADICTION, AND WHY IT IS A REAL DEFECT

The operator has DECIDED the repository topology, and it is now recorded in `.brain/verbatim-goals.md` (GOAL 164 / GOAL 173) and in the CI config:

- `MeRezaRezaei/ui2api` is the PUBLIC code repo, and `.brain/` is **NOT tracked in it**. The public copy is produced by `scripts/ci/make-public-repo.sh`, which strips the brain from HISTORY via `git filter-repo`.
- `MeRezaRezaei/ui2api-full` is the PRIVATE full copy — complete history, `.brain` tracked, every original hash.
- `MeRezaRezaei/operator-brain` is a dedicated PRIVATE shared brain repo.

But `test/credential-leak-gate.test.ts` has a LIVE half (opt-in via `UI2API_GH_LIVE=1`) that asserts the OLD rule: **a public repo must gitignore `.brain`**. That is now wrong in two ways:
1. `.brain` is not gitignored in THIS repo, and is not meant to be — it is tracked, and the public copy is produced by history filtering, not by .gitignore.
2. The rule as written cannot be satisfied by the decided design, so either the gate fails forever on a public repo or someone disables it. **A gate that cannot be satisfied is worse than no gate**, because it teaches people to ignore red.

## YOUR JOB

1. **Read the live half** and state precisely what it asserts today and what it would do on a public repo.
2. **Replace the assertion with the real contract**, which is stronger than the old one, not weaker. The decided contract is: *a public code repo must not contain brain material in ANY commit, and the corpus lives in named PRIVATE repos.* The existing `test/brain-publication-gate.test.ts` already implements the pure-decision and the derived-class parts of that; your job is to make the LIVE half agree with it rather than contradict it.
3. **Make it DECIDABLE.** The live half should be able to state, for the destination repo, one of: private (corpus may travel) / public-and-clean (verified zero) / public-and-dirty (FAIL, with the count). Prefer reusing what already exists over a second implementation.
4. **Keep it RED-able** and prove it: show it going red on a planted violation and green after. A live gate that has never been red is a pin nobody reads.
5. **If the honest answer is that the old rule should be KEPT as an additional defence** (i.e. a public repo should ALSO gitignore `.brain` as belt-and-braces), say so and keep it — but then it must not contradict the tracked `.brain` in the private repo, which means scoping it to "the public DESTINATION repo" rather than "this repo". Decide and justify.

## HONESTY CONSTRAINTS (binding)

- **Do not weaken the gate to make it pass.** If the new contract is harder to satisfy than the old, that is the point.
- **Never fabricate a network result.** The live half needs a real GitHub API call; if you cannot make one, say so and pin the logic hermetically instead — a test that pretends to have called the API and asserts on a fixture proves nothing about the API.
- Every new class you accept must be argued, not assumed, and a class you accept must be **printed with its count**, not silently dropped — a silently-accepted class is one nobody re-checks.

## FILES

- You own: `test/credential-leak-gate.test.ts`, and its README/count only if you add a file (you should not).
- You must NOT edit: `test/brain-publication-gate.test.ts` (it already implements the decided contract — read it and match it), `scripts/ci/make-public-repo.sh`, `.gitlab-ci.yml`, `scripts/ci/**`, `src/**`, `capabilities/**`, `data/**`, `.gitignore`, and `.brain/**`.
- Repo state: committed at 4d29d23. A pipeline is running; other work may land. Do NOT `git add -A`, do NOT commit, do NOT `git checkout`/`git stash` anything you did not write. Leave work in the tree and report the exact file list.
- Every command bounded: `timeout -k 5 200`. Exit 124 is a NAMED FAILURE you report.

## DELIVER
1. What the live half asserts today, quoted, and what it would do on a public repo.
2. The real contract you implemented, and why it is stronger than the old rule rather than a loosening.
3. The three outcomes it can now report, and how each is decided.
4. Your RED-then-GREEN proof, quoted.
5. Whether you kept the gitignore rule and on what grounds.
6. Commands run and real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
