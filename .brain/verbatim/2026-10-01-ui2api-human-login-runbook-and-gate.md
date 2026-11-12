You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: write an HONEST, copy-pasteable runbook for 11 sites that require a HUMAN login. You may nest subagents (depth cap 5). Do not work on other goals.

## THE TASK (runner-up #1 in `.brain/verbatim-goals.md`, verbatim)

> `#1 the 11 SIGN-OUT rows` — and the goal index says explicitly: *"a human login action — a copy-pasteable runbook is honest, a code 'fix' would be fabrication"*

That framing is the whole point and you must not blur it. These 11 model rows in `capabilities/model-verification.json` carry a condition meaning "the stored session is signed out; a real human must log in again on this site". No amount of code makes a login happen. A previous session was nearly recorded as having "fixed" them, and the correction was that a code change cannot log a human in.

## YOUR JOB

1. **Establish the ground truth from the code and data, not from the brief.** Find the 11 rows, and for each: the site/model id, its current condition value, and the evidence that says it is a SIGN-OUT condition. If the count is not 11, or some rows are a DIFFERENT condition, that is a finding — report it rather than matching the number in the brief. A previous session closed a goal on a number that was a measurement artifact.
2. **Find what the product ALREADY does for a signed-out session**, so the runbook matches reality rather than describing an ideal. Look for: how the site is detected as signed out, what the error/verdict says, whether a CLI command already points the operator at the right place, and where the session is stored for that site.
3. **Write the runbook as a real document in the repo** — a `docs/` markdown file is the right home; check what `docs/` already contains and match its conventions. It must be:
   - **per-site and specific**: the actual site id, the actual URL to visit, the actual account/identity involved where known, and the actual command to re-capture the session.
   - **copy-pasteable**: literal commands, not prose descriptions of commands. Every command bounded where it could hang, consistent with this repo's `timeout -k 5 <secs>` convention.
   - **honest about what it cannot do**: state plainly that this is a human action, that no code performs it, and what the row looks like before and after.
   - **ordered by cost**: which login is quick and which needs 2FA / a fresh device / an account the operator may not have. An operator picking one off this list needs to know which to pick.
4. **Do NOT change any of the 11 rows' condition values, and do NOT add code that tries to log in.** The deliverable is documentation. If you believe a row is MISCLASSIFIED (i.e. it is not actually a sign-out), report that separately as a finding with evidence — do not silently reclassify it.
5. **Prove the runbook is not fiction.** Every factual claim in it — the URL, the command, the site id — must be checked against the code or the data. If you cannot verify a claim, either omit it or mark it explicitly as unverified. A runbook that instructs a human to do something wrong is worse than no runbook, because it costs them their time and their trust.
6. Add a gate or extend an existing one so the runbook cannot rot: something that fails if a row in the SIGN-OUT condition is NOT covered by the runbook. That is the anti-rot property, and it is what makes this documentation a deliverable rather than a comment. Prove it goes red when you remove a row's coverage.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed and I will apply it.
- **Prefer extending an EXISTING test file over adding a new `test/*.test.ts`.** If you truly need a new one, do NOT edit `package.json` — report the exact line and I will apply it. (A previous lane regex-edited `package.json` and deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, breaking the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **NEVER print secret material.** These rows concern real accounts and real sessions. No cookie values, no tokens, no session JSON contents, no Authorization headers. Paths, site ids, hosts and modes only. If you must show that a value exists, show its length or a hash prefix.
- Do not weaken an assertion to make a test pass. A runbook gate that always passes is a gate that has not been shown to work.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.

## DELIVER
1. The ground-truth table of the signed-out rows: id, condition, evidence. Flag any discrepancy with the "11" in the brief.
2. What the product already does, so the runbook matches reality.
3. The runbook file path and its structure, with 2-3 representative entries quoted so the format is visible.
4. The anti-rot gate: what it asserts, and the red-then-green proof including the mutation that removed a row's coverage.
5. Anything you found that is MISCLASSIFIED, reported and not silently changed.
6. Real command output: test counts and BOTH tsc runs.
7. Files changed.
8. What you could NOT verify, named plainly — especially any claim in the runbook you could not check.
