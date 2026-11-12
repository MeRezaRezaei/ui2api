You are an L1 goal-agent in /home/me/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch any other file, may NOT re-plan, may NOT widen scope. You MAY spawn L2 children for narrow sub-steps.

## THE DEFECT — THE PROJECT'S FULL TEST SUITE CANNOT RUN
`npm run test:unit` is **broken**. It executes the enumerated test FILES as shell commands:

```
$ npm run test:unit
sh: 1: test/account-exact-resolution-cli.test.ts: Permission denied
EXIT=126
```

`scripts["test:unit"]` in `package.json` is a **bare list of 177 `test/*.ts` paths with NO RUNNER PREFIX**. `sh` tries to execute the first one as a program.

**Both CI configs invoke it**, so CI has been failing on this:
- `.github/workflows/*.yml:57` -> `npm run test:unit`
- `.gitlab-ci.yml:16` (its header comment) declares `npm test -> npm run test:unit (full unit suite)`

## ROOT CAUSE — I HAVE ALREADY ESTABLISHED THIS, DO NOT RE-DERIVE IT
Commit **`de4bad7`** ("test: a knob EFFECT gate — documentation coverage, name-constants, inert-stays-inert", Sat Oct 3 2026) rewrote the script line and dropped the runner. Measured:

```
BEFORE de4bad7^:  node --import tsx --test-concurrency=4 --test-timeout=120000 --test test/account...
AFTER  de4bad7:    test/account-exact-resolution-cli.test.ts test/account-surface.test.ts test/acp...
```

**THIS IS A REPEAT, NOT A NEW BUG.** Commit **`1afb09e`** is literally titled *"I broke test:unit with a regex, and the vault was being used as scratch space"* — the same class of accident, already paid for once. **There is no gate that catches it, which is why it happened twice.**

## WHY THIS MATTERS MORE THAN A TYPO
- `AGENTS.md` instructs every agent to verify with `npm run test:unit` and states it *"prints the real `# tests` / `# suites` in its last lines"*. **That documented claim is currently FALSE** — the command cannot run at all.
- Every lane in this project has been reporting per-file gate results instead, because the full suite is unrunnable. The aggregate number nobody can produce is missing for exactly this reason.

## YOUR TASK — TWO PARTS. BOTH ARE REQUIRED.

### PART A: Restore the runner
Restore the `scripts["test:unit"]` value to the `de4bad7^` form — `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` followed by the enumerated list. **Get the exact prior value from git, do not retype it from my quote:** `git show de4bad7^:package.json`.
Then reconcile the list with current reality: the list must contain every `test/*.test.ts` in the tree. **Note a recent commit added `test/hub-origin-truth.test.ts`** — confirm it is present. `test/gate-wiring.test.ts` already enforces list/tree parity in both directions, so run it and let it tell you if anything is missing.

### PART B: Add the gate that makes this UNBREAKABLE
**Restoring the prefix alone leaves the trap armed.** Add a test that FAILS if `scripts["test:unit"]` ever loses its runner again. It must assert that the script:
1. begins with an actual runner (e.g. `node --import tsx` or `tsx`) — **not** a bare path;
2. contains the `--test` flag;
3. still carries the concurrency/timeout flags (the repo depends on `--test-concurrency=4 --test-timeout=120000`; see `test/test-timeout-discipline.test.ts`, which likely already pins the timeout discipline — coordinate, do not duplicate);
4. every `test/...` token it lists actually exists on disk.

**Recommended home: `test/gate-wiring.test.ts`** — it already validates this exact string, so the gate that watches the LIST should also watch the RUNNER. The breakage happened inside the very string that gate already reads, and it read the list but not the runner. Confirm that is the right home by reading it first; if you find a clearly better home, use it and say why in your report.

**Also verify the gate FAILS when it should** — mutate the script in a scratch copy or make the edit and revert, and report the literal red. **A gate that has never been shown to bite has not been shown to work.** This is the same standard the previous lane was held to.

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` with: agent id, LEVEL (L1), rung (EXECUTE), parent (L0), artifact (`package.json` + the gate file), start time, and the timestamp of that first action.

## GLOBAL CONSTRAINTS
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry. **The full suite is long — it is CI's lane. Do NOT run the entire `npm run test:unit` yourself expecting it to finish in a terminal; run targeted files bounded. If you do attempt it, bound it hard and report the timeout honestly rather than hiding it.**
- Never fabricate a round trip. An unearned green is a FAILURE. **Report `CI running — watcher pending` style honesty if the full suite is out of your reach; do NOT claim the suite passes when you only ran a subset.**
- Never touch `/opt/ui2api`, systemd, or the repo's `data/` (the `0700 ui2api:ui2api` vault — you will get EACCES; do NOT sudo).
- Leave the machine as you found it. Scratch only under `/tmp/codeg-acp/`; clean up before reporting.
- GIT DISCIPLINE: `git add` EXACT paths only, NEVER `git add -A`/`.`. Your files are `package.json` and your gate file. **DO NOT commit** — the orchestrator commits and pushes at fan-in.
- Assertions inside real top-level `test(...)` calls, NEVER in a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## STEPS
1. Registration line.
2. Read `test/gate-wiring.test.ts` and `test/test-timeout-discipline.test.ts` first — understand what is already pinned so you do not duplicate a check.
3. Reproduce the breakage: `timeout -k 5 60 npm run test:unit` and capture the literal failure + exit code. **This is your RED baseline.**
4. Restore the runner in `package.json` from `git show de4bad7^:package.json`.
5. Write the new gate test, run it against the BROKEN form to prove it is red (do this by temporarily reverting the fix), then against the FIXED form to prove green. Report BOTH literal outputs.
6. Run the affected suites bounded: `timeout -k 5 200 npx tsx --test test/gate-wiring.test.ts test/test-timeout-discipline.test.ts` and any other file that reads `package.json` scripts. **Grep for other readers of `scripts["test:unit"]` or `package.json` scripts and run those too** — a restored prefix could change behaviour a doc-truth gate depends on.
7. `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → clean.
8. Confirm the list is complete and correct: report the file count and that `test/hub-origin-truth.test.ts` is present.

## REPORT BACK (this exact shape)
1. **RED baseline at Step 3** — literal output and exit code.
2. **What changed** — the exact new `scripts["test:unit"]` prefix, and file:line for the gate.
3. **The gate's RED (broken form) and GREEN (fixed form) outputs** — both literal.
4. **Suites run at Step 6** — literal pass counts, and any other readers of the script you found.
5. **File count + confirmation `hub-origin-truth` is listed.**
6. **Whether the full suite was actually run** — yes/no, and if no, say so plainly. **Do not imply the suite passes when you did not run it.**
7. **Decisions you made**, with the why.
Be honest. If a step did not go as specified, say so plainly.
