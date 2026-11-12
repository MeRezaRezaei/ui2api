You are an L1 agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE deliverable: a hermetic gate that PROVES `.brain` can never reach a public repository, and the shared-private-brain-repo contract it depends on. Do not touch any other file. Do not spawn subagents. Work fast and edit early.

## WHY THIS IS A GATE AND NOT A NOTE

The operator's requirement: the code repo on GitHub will be PUBLIC, and `.brain` must live in a dedicated PRIVATE GitHub repo shared across all their projects. The opencode-ci kit already implements the divert at runtime — its `mirror_to_github` job checks the destination's visibility with the GitHub API and **refuses** to push `.brain` to a non-private repo, diverting it to `GITHUB_BRAIN_REPO` instead.

But that check runs at MIRROR time, on the deploy box, with a token. It is late. If it is wrong, the damage is already published. **This gate makes the same property hold at BUILD time, in the ordinary test suite, with no token and no network** — so a mistake fails a pipeline in seconds instead of publishing an operator transcript to the world.

## WHAT MUST BE TRUE — and each one needs a hermetic pin that can go RED

1. **`.brain` is currently TRACKED in the repo.** Measured: 31 tracked files. That is deliberate — the corpus is the source of meaning, and it is committed on purpose so it is versioned alongside the work. The gate must therefore NOT assert that `.brain` is untracked. It asserts something narrower and more useful.

2. **The artifact/mirror path never carries `.brain` into a non-private destination.** The kit's rule is: if the destination is private, `.brain` travels with the main mirror; if not, it is diverted to a repo whose privacy is verified. Pin that logic's *shape* hermetically — extract the decision into a pure function that takes `(destinationIsPrivate, brainRepo, brainRepoIsPrivate)` and returns the decision, then pin every branch of it, including the refusal branch where neither is private. **A pure function is testable with no network; the shell version of the same logic in the kit is not.** If the kit's shell cannot be exercised hermetically, pin the CONTRACT (the states and what each must do) and say clearly that the shell implementation is not what you tested.

3. **The credential-bearing material in `.brain` is characterised and pinned, so drift is visible.** Measured, and put these numbers in the test with a comment saying they were MEASURED: no literal tokens (a scan for `ghp_`/`gho_`/`glpat-`/private-key headers finds none), but `.brain/verbatim.md`, `.brain/verbatim-goals.md` and one archived verbatim file match secret-ish vocabulary, and the corpus carries real infrastructure addresses (`185.204.197.242`, Tailscale `100.100.4.100`, LAN `192.168.1.5`). **The pin should fail if a NEW literal token appears**, and should NOT fail merely because prose says the word "password". A gate that cries wolf on prose gets ignored, which is worse than no gate.

4. **The vault can never reach GitHub or an artifact.** `data/` is gitignored with 0 tracked files. Pin that: if any `data/` path ever becomes tracked, the gate goes red. `data/` is real captured login state for real accounts and is the single worst thing that could leak.

5. **A package-wide public-release gate.** `session.lock.json` files (33 of them) carry cookie NAMES and localStorage KEY names — never values — plus a `data/<host>/.session/state.json` path. For a public repo that is low-severity but not nothing. Decide and state whether the gate should treat it as acceptable-and-documented or as a finding, and pin whichever you choose. **Do not silently change packaging** — the whole point is a pin, not a refactor.

## THE MOST IMPORTANT HALF

Every one of these pins must be **RED-able**. A gate that has never been red is a pin nobody reads, and this repo has a documented case of exactly that: the GOAL 171 anti-rot gate cited line numbers and passed against code it was not actually testing. So: for at least the two most important assertions, **mutate the thing you are checking and show the gate going red, then restore it.** Quote both runs.

## HONESTY CONSTRAINTS (binding)

- **Do not assert something you did not measure.** Every number in the test must come from a command you ran, and the comment must say it was measured and when.
- **Do not make the gate pass by weakening `.brain`'s visibility.** The corpus stays tracked; the gate's job is to prove it never lands somewhere public.
- **If a property cannot be checked hermetically**, say so and pin the contract instead. Do not fake a network call with a fixture that proves nothing.
- Never fabricate a verification or a test pass.

## FILES

- You own: ONE new test file, `test/brain-publication-gate.test.ts`, wired into `scripts["test:unit"]` in `package.json` AND with README's unit-test file count updated. **This repo has a GOAL 145 gate that fails the build if a shipped test file is not wired into `test:unit`, and a `doc-numbers-truth` gate that fails if README's count drifts — both have fired in this repo before, so do both.**
- You must NOT edit: `.gitlab-ci.yml`, `.github/**`, `.opencode-ci/**`, `src/**`, any existing `test/**` file, `capabilities/**`, `data/**`, `.gitignore`, and `.brain/**` (the corpus is the subject, not the object — never edit it).
- Read the kit's real implementation to pin its actual contract: `~/Documents/projects/gitlab-ops/opencode-ci/gitlab-ci.snippet.yml`, the `mirror_to_github` job, especially the block commented `THE .brain RULE (the operator's, verbatim intent)`.
- Look for an existing gate this should MATCH rather than duplicate — check `test/credential-leak-gate.test.ts` and anything else that already scans `.brain` or `data/`. **Two gates scanning the same thing will drift apart, and one of them will rot.**
- Every command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE.
- Repo state: committed at `b51e290`. Another lane is concurrently editing `.gitlab-ci.yml` and adding a script under `scripts/ci/` — do not touch either. Do NOT `git add -A`, do NOT commit; leave work in the tree and report the exact file list.

## DELIVER
1. The five properties and, for each, the exact assertion and how a reader knows it is load-bearing.
2. **The mutation proof** — at least two assertions shown going RED and then restored, quoted.
3. The measured numbers you pinned, and how you measured them.
4. Whether the kit's SHELL implementation is covered or only its contract, stated plainly. This is the most important honesty question in the task.
5. Any existing gate you matched or that already covered part of this — and what you did NOT duplicate.
6. `package.json` and README count updated, quoted.
7. Commands run and real output (`# pass`, `# fail`).
8. Files changed.
9. What you could NOT prove, named plainly.
