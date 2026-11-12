You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 173): close the content-level leaks that block the public GitHub copy. Do NOT expand scope, do NOT spawn subagents. Act early — read only what you need, then edit.

## THE MEASURED SITUATION (pipeline 967, real, quoted)

    brain paths (all commits, by name)         priv=50    pub=0     PASS
    brain markers inside blob CONTENT          priv=517   pub=102   FAIL
    commit messages naming the corpus          priv=201   pub=30    FAIL
    credential tokens / private keys           priv=0     pub=0     PASS
    measured infra addresses                   priv=56    pub=1     FAIL
    data/ session vault paths                  priv=0     pub=0     PASS

The PATH strip is correct and the private full backup is published and verified. What is left is the structural blind spot path filtering cannot close: brain material living INSIDE files with innocent paths, and commit messages that name the corpus.

## YOUR JOB, IN ORDER

1. **IDENTIFY, before you change anything.** For each of the three failing classes, list the ACTUAL surviving occurrences: which file path, which commit, which line/snippet. Use a scratch clone in /tmp (never the real repo — `git filter-repo` rewrites history and the tree here is shared with other agents). A scrub written without seeing what it is scrubbing is a guess.

2. **Classify what you find, and be honest about which is which.** I expect several distinct kinds, and they must not be conflated:
   - the corpus QUOTED inside a non-brain file (a transcript excerpt pasted into a README, a design doc, a source comment, a test fixture);
   - a file that is genuinely part of the project but *mentions* the corpus (a gate script, a doc that says "see .brain/verbatim.md"). Removing these wholesale is usually WRONG — it would delete real code;
   - commit MESSAGES that name the corpus, including renames like "relocate verbatim corpus to .brain" and the GOAL entries that reference it.
   For each, decide and WRITE DOWN whether it must be removed, rewritten, or is acceptable. "Acceptable" is a legitimate answer for a project file that merely REFERENCES a private path — but it must be an argued decision, and if it is acceptable then the SCAN must stop flagging it, otherwise the gate is crying wolf and will be ignored.

3. **The fix**, wherever it belongs:
   - commit messages: a `--message-callback` in the existing filter (see `scripts/ci/make-public-repo.sh`, which already has one — extend it, do not write a second filter).
   - blob content: extend the existing `--replace-text` / residual-replacement step in the SAME script. Prefer a DERIVED rule over a hand-written blocklist: a new verbatim file, a new goal entry, or a new infra address should be caught by construction. If some class genuinely cannot be derived (an arbitrary English prose quote), say so and use the narrowest rule you can justify.
   - the infra address: one survivor. Find it and decide whether removing it is right — note `127.0.0.1` is deliberately INFORMATIONAL, not a failure, so this is a real external address.

4. **Re-verify hermetically in your scratch clone** and report the SAME two-column table. Target: every FAIL class at pub=0, or an argued ACCEPTED with the scan narrowed to match. The scanner self-test must still fire on a planted probe.

## HARD CONSTRAINTS

- **NEVER modify the real repo's history.** Work in a /tmp clone. `git filter-repo` on the working repo is unrecoverable.
- **Do not weaken the verification to make it pass.** The two-column check and the scanner self-test are the only things standing between the operator's complete transcript and a public repository. If you cannot get a class to zero, report the number and WHY, and leave the gate red. A red gate that is correct beats a green gate that is a lie — this project has three separate instances of that lesson already.
- **Do not delete real project code to make a scan happy.** If a file is genuinely the project, it stays.
- The other open defect in this job, already fixed and not yours: GIT_DEPTH, the refspec shape, and the detached-HEAD branch reconstruction.

## FILES

- You own: `scripts/ci/make-public-repo.sh` (the message-callback and the residual content replacement, in place), `scripts/ci/public-repo-paths.txt` ONLY if a genuinely new path must be added, and `test/brain-publication-gate.test.ts` if the accepted-classes decision changes what the gate asserts.
- You must NOT edit: `.gitlab-ci.yml`, `.github/**`, `.opencode-ci/**`, `src/**`, `capabilities/**`, `data/**`, `.gitignore`, and `.brain/**` (the corpus is the SUBJECT — never edit it).
- Scratch in /tmp only, deleted when done. Do not leave a `.tmp-*` in the repo.
- Repo state: committed at 37398a7, tree clean. Other lanes have been active in this worktree; do NOT `git add -A`, do NOT commit, do NOT `git checkout`/`git stash` anything you did not write. Leave your work in the tree and report the exact file list.
- Every command bounded: `timeout -k 5 300`. filter-repo over 604 commits is seconds; give the scan real time. Exit 124 is a NAMED FAILURE you report.

## DELIVER
1. The ACTUAL surviving occurrences, listed by class with file/commit/line. This is the core deliverable — the numbers alone are not a diagnosis.
2. For each class: remove, rewrite, or accept-with-reason. Say which, and why.
3. Your fix, and why it is derived rather than hand-listed (or an honest admission of the part that is not).
4. The two-column table after your change, same format as above.
5. The scanner self-test still firing.
6. Commands run and real output.
7. Files changed.
8. What you could NOT close, named plainly with the real number.
