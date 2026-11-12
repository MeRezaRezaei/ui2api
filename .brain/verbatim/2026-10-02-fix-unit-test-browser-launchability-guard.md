You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: give the browser-dependent UNIT tests a correct launchability guard, replacing one that guards the wrong thing. You may nest subagents. Do not work on other goals.

## THE DEFECT, MEASURED ON THIS BOX, NOT HYPOTHETICAL

`npm run test:unit` currently fails **3 tests**, all in `test/wigolo-engine.test.ts`:

    Executable doesn't exist at /home/me/.cache/ms-playwright/chromium_headless_shell-1228/...

A lane measured why, and the diagnosis is precise:

> The `maybe()` guard (`:130-136`) is `if (!env) { t.skip(...) }`. `env` is set at
> `:100-116` by a top-level `await` that health-polls the daemon and resolves on
> `{status:"healthy"}`. **That is a liveness signal for the daemon process and
> says nothing about whether its browser tier can launch.** So: daemon up + browser
> dead -> `maybe()` returns `fn()`, the browser work happens INSIDE the test body
> (`:141`, `:149`, `:180-181`, `:194`), and there is **no `catch` anywhere in the
> test bodies** -> red.

**The guard is on the wrong side of the seam.** It asks "is the daemon running?" when the question is "can this browser launch?".

The same lane found two more tests with **no guard at all**:
- `test/session-store.test.ts` — `launchBrowser()` at `:181` and `:233`, inside `try{}finally{}` with **no `catch`**
- `test/prompt.test.ts` — `new ChatDriver` x3 plus a real `startPromptd` -> real `ChatPool` (`:163,188,213,246`), no `catch`

## WHAT TO BUILD

A **launchability** guard — the same one `test/integration.ts` now uses — placed at the browser-launch seam, and shared rather than re-typed. Read `test/helpers/browser-verdict.ts` and `test/integration.ts` first: a verdict channel and a classifier already exist, and the point is that the unit lane should not grow a third idiom. The existing `maybe()` idiom is duplicated in three mutually incompatible forms and **none of the three is at the launch seam**, so consolidation is part of the job.

1. **Establish the failure inventory yourself** before changing anything. Which tests in `test/` actually launch a browser, and what does each do when the launch fails? The handoff above is a measurement, not a command you ran — verify it. A lane noted it could not trace every route in three files, so state what you confirmed and what you did not.
2. **Design the guard.** It must distinguish a missing browser binary from a product regression, the same way the integration classifier does. Decide and justify: does a unit test SKIP on a missing binary, or FAIL? A skip that is silent is the failure this repo keeps fighting; a permanent red for a missing cached binary is the artifacts-uploader mistake. **Argue the choice.**
3. **A load-bearing decision you should think hard about.** If these tests SKIP, then on this box they stop testing anything, and the suite reports green while the browser half is unverified — which is the *same* problem the verdict channel was built to fix. **Do not make the unit lane green by making it skip.** If you conclude they must FAIL, say so and implement that, even though it means the local box is red until the binary is installed. A red that means something beats a green that means nothing.
4. **Prove red-then-green in both directions**: with no browser binary, and with one. The box has `chromium-1228` but not `chromium_headless_shell-1228`; the launcher's ladder may well be able to use the former. Establish which, because it decides whether these three tests should be red or green HERE.
5. **Do not weaken the tests' assertions.** The guard decides whether a test RUNS; it must not change what a running test asserts.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- **Do NOT `git checkout`, `git stash`, or `git reset` ANYTHING.** An earlier `git reset --hard` here destroyed a running lane's in-flight work. **Another lane is editing `src/runtime/requirements.ts` right now — do not touch that file.**
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `package.json`, or `README.md`. Report exact edits.
- **Prefer extending EXISTING test files.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` both clean.
- **Every subprocess/network call in a test MUST carry a timeout or kill** — `test/test-timeout-discipline.test.ts` enforces it and caught me within the hour.
- **Do not weaken an assertion to make a test pass.** A red gate that is correct beats a green gate that is a lie.
- **Prove gates go red by mutation and name the mutation.** If it does not fire, establish whether the gate is broken or you mutated the wrong thing — that happened three times today.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- Never print secret material.

## DELIVER
1. The verified inventory: which tests launch a browser, and what each does when the launch fails. Say what you could not trace.
2. Whether the box's browser CAN launch via the existing ladder, with the evidence — this decides red vs green here.
3. Your decision on skip-vs-fail, argued, including the honesty cost of each.
4. The change, and red-then-green in both directions with the mutation named.
5. Real command output: test counts and BOTH tsc runs, plus the three tests' before/after status.
6. Files changed.
7. What you could NOT prove, named plainly.
