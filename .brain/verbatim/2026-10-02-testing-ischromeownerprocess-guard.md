You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: add the missing tests for an existing guard. Do NOT change the guard's behaviour.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`** — registration is at fan-in. Report the file you created.
4. **No unit test may read the real machine** — `test/host-independence-gate.test.ts` FAILS CI on host-binary execs or `os.userInfo()`/`homedir()`/`hostname()`. Use stubs/injected seams. This one matters especially here: the guard under test is *about* the machine, so find the seam it already exposes rather than reading `/proc`.
5. **Never believe a test until you have watched it fail against a broken guard.**

## WHAT IS UNTESTED

Commit `4967d9d` (2026-09-29) added `isChromeOwnerProcess()` to `src/runtime/browser.ts` and made the browser launch **hard-throw for a non-owner process**. It shipped with `testfiles=0`. Its follow-up `07f779a` rewrote the guard and also shipped no test.

`grep -rn "refusing to spawn\|isChromeOwnerProcess" test/` returns **empty**. Nothing asserts the refusal.

## WHY IT MATTERS

This repo's doctrine: the point of use is a **dedicated Linux user** (`ui2api`, uid 1010), and the operator's interactive browser **cannot** be driven — "that is a wall, not a bug to engineer around". This guard is what enforces it. If it silently stops firing, the daemon drives whichever profile it can find and the property the entire `chrome-owner` design exists to protect is gone, **with no test to notice**.

## THE JOB

1. **Read `isChromeOwnerProcess()` and its call site first**, and establish exactly what it does: what "owner" means, what it compares, what it throws, and **which seam lets you control that answer without touching the real machine.** That seam almost certainly already exists (`resolveChromeOwner()` in `src/runtime/chrome-owner.ts` takes no arguments and reads the machine — so find what the browser path uses instead, or what can be injected).
2. **Write tests that pin the guard's ACTUAL current behaviour.** Do not write tests for behaviour you think it *should* have. If you believe the guard is wrong, that is a finding to REPORT, not a licence to change it — changing it would be an unverified browser-launch behaviour change on the most safety-critical seam in the project, and it is out of scope here.
3. Cover, at minimum, the discriminating cases: the owner case (must NOT throw) and the non-owner case (must throw). If the guard distinguishes more than two states, cover those too.
4. **Prove each test bites.** For each assertion, mutate the guard so it is wrong in that specific way and show the test goes red; restore it. **Report the numbers.** A test nobody watched fail is a test nobody can trust — that is the standing lesson of this repo, which has shipped several vacuous gates.

## FILES YOU OWN

- ONE new test file, in `test/`, named for what it pins. Report the name.
- `src/runtime/browser.ts` and `src/runtime/chrome-owner.ts`: **READ ONLY.** If a seam does not exist to test the guard hermetically, say so and report it — that is a finding, and the honest answer may be that the guard needs a seam before it can be tested. Do not add one in `src/`.

## REPORT BACK (concise — this is what survives)

- what the guard actually does, and the seam you used to control it
- the exact file list, and the tests' names
- each mutation: what you broke, and the before/after counts
- whether the guard's behaviour looks CORRECT to you, said plainly — and if you think it is wrong, exactly how, WITHOUT changing it
- whether any seam had to be invented, or whether the existing ones sufficed
