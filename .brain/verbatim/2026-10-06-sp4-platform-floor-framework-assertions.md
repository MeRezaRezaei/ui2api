You are lane `sp4-gate-sees-framework`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: make the platform-floor gate assert the framework version it currently cannot see. You must NOT install teleframe, must NOT touch Laravel, must NOT expand, and must NOT spawn subagents.

## THE DEFECT — the stage's own gate cannot observe the thing the stage changes
`tests/Feature/W350PlatformFloorTest.php` is **8 tests, 140 assertions, all green** — and it is SP-4's own gate ("W350PlatformFloorTest green"). Measured: it asserts the **PHP floor and extensions only, with ZERO Laravel assertions**, and it reads only **`composer.lock`**.

Two consequences, both measured:
1. **SP-4 changes the framework from `laravel/framework => ^8.75` to a 13.x floor. This gate cannot see that.** It would stay green through the entire five-major jump — the exact change the stage exists to make.
2. **It reads only the lock, so with `merezarezaei/teleframe` absent it cannot see teleframe's twelve extensions at all.** And its `gmp` pin currently **passes VACUOUSLY**: `composer.lock` has 16 distinct `ext-*` requires and `ext-gmp` has **0** consumers, while the test's own message at `:308` reads *"merezarezaei/teleframe requires ext-gmp, so CI cannot…"* — attributing a requirement to a package that is not installed.

**Why this is the same defect class the whole package line has been closing:** a gate that is green while unable to fail. Here it is worse than vacuous — it is the **named gate for the stage**, and it is blind to the stage's headline change.

## WHAT TO DO — this lane is the framework half only
1. **Read `tests/Feature/W350PlatformFloorTest.php` in full first.** Understand the eight tests, how it derives the floor from `composer.json`, how it checks `composer.lock` and the CI image, and what `BUILT_IN_EXTENSIONS` (`:85`) is for. Match its structure, naming and assertion style.
2. **Add framework assertions.** The gate must now assert the **Laravel framework constraint and the installed framework version**, and it must fail when they violate the declared floor. Read `tests/Feature/W352Laravel9StageTest.php:155` (`ABANDONED_REHEARSAL_MAJORS = [9, 10, 11]`, enforced on both the constraint and installed sides at `:231`) — **that test already pins the Laravel-9-decision machine-pinned, and your new assertions must AGREE with it rather than restate it differently.** Two gates disagreeing about the framework is the failure mode; if they would, say so and reconcile by importing/deriving, not by copying.
3. **Decide and record where the destination floor comes from.** `^8.75` → `13.x` is five majors and the project's decision is **big-bang skip, no ladder** (`docs/W352-laravel9-stage.md:576` records `1ef3f7a3` reverting `^9`→`^8.75`; `:774` sets the destination). The written SP-4 plan pins **`^13.30`** because `13.12+` sits inside two advisory ranges. **Read the constraint from the project's own source of truth if one exists; if the only source is the plan, cite the plan and mark the advisory ranges UNKNOWN (they were not re-measured).** Do not invent a floor number of your own.
4. **Make the assertions falsifiable and prove it.** A gate that cannot go red is the defect. Demonstrate, on a copy, that the new assertions **FAIL** when the framework constraint is set to a value inside `ABANDONED_REHEARSAL_MAJORS` (e.g. `^9.0`) — that is the exact falsifier, and it must be shown going red and then restored byte-identical.
5. **Report, do not unilaterally fix, the vacuous `gmp` attribution.** Correcting a message that may encode someone else's reasoning is a judgement. State the measured truth (0 consumers; the package is not installed; the entry is forward-provisioning) and let the plan's T4.3 or the operator decide. **Do NOT delete the `gmp` entry** — it is forward-provisioning for a package about to arrive.

## SCOPE — deliberately narrow, say so in your report
The SP-4 plan lists three gate tasks: **T4.1 gate sees the framework** (this lane), **T4.2 gate reads teleframe's installed manifest**, and **T4.3 reconcile the vacuous gmp**. You own **T4.1 only**. T4.2 needs teleframe installed and cannot be written meaningfully until the `require` lands — say that plainly rather than stubbing it. T4.3 is the judgement above.

## HARD CONSTRAINTS
- You may edit **`tests/Feature/W350PlatformFloorTest.php`** only, plus a `.brain/DECISION_LOG.md` entry if this project keeps one (append only, matching the existing `D-` heading style).
- **Do NOT** edit `composer.json`, `composer.lock`, `.gitlab-ci.yml`, `.ci/**`, `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`, or any other test file.
- **Do NOT** run `composer require`/`update`/`install`, do not install teleframe, do not modify the lock.
- **Do NOT** modify `.worktrees/**`, `/home/me/Documents/projects/.wt-pkg-line-ci-sodium`, `/home/me/Documents/projects/.wt-sp4-plan`, or any `build/sp4-*` or `docs/sp4-plan` branch.
- Work on your own branch. **Never commit to `dev`** — it carries uncommitted files from a concurrent workstream.
- Stage explicit paths; never `git add -A`. **After writing, run `git diff --stat <path>` and confirm it holds only your change before staging.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The 8 existing tests **before**, quoted, so the before/after is visible.
2. `git diff`, quoted in full.
3. The gate **after**: the original 8 assertions plus your new ones — quote the full summary with assertion count (it must be **greater than 140**, and say by how many).
4. **The falsifier**: with the framework constraint forced to a value inside `ABANDONED_REHEARSAL_MAJORS`, quote the gate going RED with your assertion naming it; then restore byte-identical and quote GREEN.
5. Proof your new assertions **agree** with `W352Laravel9StageTest.php:155` — quote the shared constant or the derivation, and show a case where one would fail if the other did.
6. `php bin/collected-vs-declared-tests.php` → `LOST=0` and exit 0 (adding tests must not lose any).
7. Your vacuous-`gmp` report item with its evidence.
8. What you declined to do (T4.2/T4.3) and why.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-gate-sees-framework`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `tests/Feature/W350PlatformFloorTest.php`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `test: the platform-floor gate now asserts the framework — it was blind to the stage's own headline change`. Report branch and sha.

## REPORT BACK (≤280 words)
- what the 8 existing tests assert, and the zero-Laravel-assertion finding, quoted
- the framework assertions you added, and where the destination floor is read from
- proof your assertions agree with W352Laravel9StageTest rather than restating it
- the falsifier, quoted, red and green
- the after summary with the new assertion count, and `LOST=0`
- your vacuous-gmp report item
- what you declined (T4.2/T4.3) and why
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
