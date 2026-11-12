You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal (GOAL 180) end to end. An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, re-decide the goal, or touch files outside the list below.

## HARD RULES (not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out.** Previous lanes that fanned out returned truncated results and orphaned children whose output is permanently unrecoverable.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` IS allowed and you may need it — the GOAL 145 gate (`test/gate-wiring.test.ts`) reads the git INDEX, so a new test file must be `git add`ed to be seen. Leave the commit to the orchestrator.
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` — full suite is CI's lane; concurrent runs on this shared box cause `ERR_WORKER_INIT_FAILED` false failures.
5. **NEVER commit `data/`, `.brain/`, or session material.** `data/sessions/` is the operator's real gitignored vault of real credentials. Never read it in a test.
6. **No unit test may read the real machine.** `test/host-independence-gate.test.ts` FAILS CI if a test shells out to a host binary (`getent`, `id`, `whoami`, …) or calls `os.userInfo()`/`homedir()`/`hostname()`. That gate just caught one of my own gates this session. Use a temp dir and injected seams.
7. **Every new test file must be registered in `scripts["test:unit"]` in `package.json`**, and any file-count figure in `README.md` corrected. Another lane may touch `README.md` concurrently — re-read it before you edit and state the number you found.

## THE FINDING

`src/runtime/session-store.ts` (around line 444) contains a comment citing `test/session-injection-fidelity.test.ts` as the gate that asserts **absence of the `__ui2api_replay_skipped` marker proves the replay actually ran**. **That test file does not exist.**

This is the third instance of a "phantom gate" class found today (the other two: `test/chrome-profile-path-truth`, `test/posture-scan-truth` — both were claimed by comments in `src/` and both absent; both now exist and are mutation-proven). This one has the **highest blast radius of the three**, because the claim is on the CREDENTIAL path:

> the class it would catch is a session snapshot that is written, reported as injected, and where the browser actually runs SIGNED OUT.

## YOUR JOB, IN THIS ORDER

### PART 1 — establish the truth before changing anything

Read `session-store.ts` around the citation and find every real use of `__ui2api_replay_skipped`. Answer by measurement, not by assumption:

1. Who WRITES the marker, who READS it, and what does each do with it?
2. Is the comment's CLAIM true — i.e. does absence of the marker actually establish that the replay ran? Or is it an inference that would not survive contact with the code? **State which, plainly.** If the claim is wrong, that is the finding and it must be said out loud rather than papered over by writing a test that agrees with it.
3. Does any EXISTING test already cover this? Name file + test name, or say none exists.

### PART 2 — make the claim true, or correct it

- If a real fidelity gate is warranted: write it as a genuine behavioural gate and prove it BITES by mutation (change what it pins, watch it go red, restore). Every gate in this session shipped vacuous until mutation was run; yours is not believed until watched to fail.
- If the claim is simply wrong: correct the comment to what is actually true. A wrong comment about credential replay is worse than no comment.

### PART 3 — the durable fix, which is the real point of this class

A gate that can be named by a comment and never written WILL be named again — two have already been. Add a gate that **FAILS when `src/` (and `scripts/`) cites a `test/*.test.ts` file that does not exist on disk.** This makes the CLAIM ITSELF checked, so the class cannot regrow silently. Sweep `src/` and `scripts/`, and report every instance you find — including ones you are not fixing.

Watch out for one FALSE POSITIVE that has already been seen: `scripts/ci/forbidden-release-paths.txt` cites `release-exclusion-single-source.test.ts` and that is probably an intentional FORBIDDEN path, not a claim. Report it, do not "fix" it.

## FILES YOU OWN

- `src/runtime/session-store.ts` (comment, and ONLY if Part 1 shows a real code defect — report rather than expanding scope)
- ONE new test file for the fidelity gate (if warranted)
- ONE new test file for the phantom-gate sweep gate
- `package.json` + `README.md` (registration only)

## REPORT BACK (concise — this is what survives)

- PART 1: who writes/reads `__ui2api_replay_skipped`; is the claim TRUE or WRONG; which existing test covers it (file + test name) or "none"
- PART 2: gate written or comment corrected — which, and why
- if a gate: its test name, pass count, and the mutation before/after numbers
- PART 3: your sweep's FULL list of `src/`/`scripts/` citations of non-existent test files, and whether each is a real claim or an intentional exclusion
