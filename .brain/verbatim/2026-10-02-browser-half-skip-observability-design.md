You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: close the gap where the browser-dependent half of the suite SKIPS with nothing asserting the skip did NOT happen. You may nest subagents. Do not work on other goals.

## THE GAP, AS MEASURED AND HANDED OVER

A lane auditing CI reported, verbatim:

> **Coverage is silently absent when it fires.** `process.exit(0)` -> `npm test` passes -> `deploy` unblocks. Nothing asserts the skip did not happen; there is no marker, counter, or distinct job status. The only signal is one `stderr` line in a ~3,500-line log.
>
> **It protects the integration lane only.** In job 3657 the unit lane had the same fault with no guard — `wigolo-engine.test.ts` skipped on daemon unavailability, the daemon DID start, so `maybe()` did not skip and the browser died INSIDE the test. A libnspr4 recurrence would still red `test:unit` through that path, and any other browser-dependent unit test has no guard at all.

The integration skip is in `test/integration.ts` — it matches ONLY the dynamic loader's own diagnostic (`error while loading shared libraries` / `cannot open shared object file`), prints a loud message, and `process.exit(0)`. That narrow matching is deliberate and correct: a browser that loads and then MISBEHAVES must still fail hard.

The faults themselves are intermittent — the `libnspr4` incident sat in a ~12-minute window, and the most recent 15 `verify` runs all print `INTEGRATION OK` with an identical image digest.

## THE PROBLEM YOU OWN

A skip that is loud in a 3,500-line log is not observable. Nobody reads it. And `deploy` unblocks on it, so a silently-unverified browser half reads as a green pipeline.

**Decide what the right steady state is.** Options, and there may be a better one:
- (a) make the skip leave a MACHINE-READABLE artifact or marker that a gate reads, so "the browser half did not run" is a first-class, assertable fact rather than a log line;
- (b) make it a DISTINCT exit code that a gate treats as its own outcome;
- (c) have `verify` explicitly assert that the browser half ran, and FAIL when it did not — the strictest reading, and the one that costs the most when the fault is somebody else's mirror;
- (d) something better.

**Weigh (c) honestly.** The fault has been intermittent and mirror-side. Making the pipeline permanently red on a transient Debian signature is the same class of mistake as the artifacts-uploader burst — a permanent red for a cleared fault trains people to ignore red. But making it silently green means a real browser regression in the integration lane could hide behind a skip. **Find the design that distinguishes those two cases**, or say plainly that it cannot and name the trade you chose.

## ALSO IN SCOPE

1. **The unit lane's browser-dependent tests have no guard at all** — `wigolo-engine.test.ts` is named specifically. Find every test in `test/` that depends on a browser or a daemon, and establish what each does when the browser cannot launch. Some may already `skip`, some may `maybe()`, and at least one was observed dying INSIDE the test rather than skipping. Report the inventory with what each does. **Do not change their behaviour** — that is a separate, riskier decision and I will make it after reading your inventory.
2. **Establish whether a machine-readable marker already exists** in CI that records which suites ran. If one does, the fix may be to populate it rather than invent something new.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`, `git stash`, `git reset` anything you did not write. **Other lanes share this worktree and an earlier `git reset --hard` here destroyed a lane's in-flight work.** Treat every file you did not write as sacred.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report exact edits — for `.gitlab-ci.yml`, give exact YAML.
- **Prefer extending an EXISTING test file.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` both clean.
- **Every subprocess and network call you write in a test MUST carry a timeout or a kill.** `test/test-timeout-discipline.test.ts` enforces this and it caught a violation I introduced an hour ago.
- **Do not weaken an assertion to make a test pass.** A red gate that is correct beats a green gate that is a lie.
- **Prove any gate you add goes red by mutation, and name the mutation.** If it does not fire, establish whether the gate is broken or you mutated the wrong thing — **that happened three times today**, including mutating a prose sentence when the gate pinned an HTML anchor.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- Never print secret material.

## DELIVER
1. What observable signal exists TODAY when the browser half does not run, and who actually reads it.
2. Your recommended design, with the trade named — and specifically how it distinguishes a transient mirror fault from a real browser regression, or an honest statement that it cannot.
3. The inventory of browser/daemon-dependent unit tests and what each does when the browser cannot launch.
4. Red-then-green for whatever you build, with the mutation named.
5. Exact YAML for `.gitlab-ci.yml` if your design needs it — do not apply it.
6. Real command output: test counts and BOTH tsc runs.
7. What you could NOT prove, named plainly.
