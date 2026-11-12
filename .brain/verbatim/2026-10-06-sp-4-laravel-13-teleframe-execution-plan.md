You are lane `sp4-plan-write`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: write the missing SP-4 execution plan, from measured facts only. You must NOT implement any of it, must NOT install anything, must NOT spawn subagents.

## WHY THIS LANE EXISTS — a plan that does not exist
The roadmap names SP-4 as `Laravel 13 + Teleframe` and points at `docs/superpowers/plans/2026-10-04-sp4-laravel13-teleframe.md`. **That file does not exist.** Every sibling stage has a plan file (`sp1-naming-normalisation.md`, `sp2-data-layer-persistence-only.md`, the `ddd-laravel13-teleframe-platform.md` parent, an `INDEX.md`, and four per-plan `.summary/.changelog/.risks/.considerations` companions). SP-4 is the one stage with a roadmap row and no plan, so there is nothing to execute against and nothing to verify against.

## YOUR SOURCE OF TRUTH — the measured facts, all already established
Do not re-derive these; use them, and cite where each came from. If you cannot verify one from the repo, mark it UNKNOWN rather than asserting it.

**Package.** `merezarezaei/teleframe` is a **private GitLab** package (`gitlab.pubg-sell.ir/MeRezaRezaei/teleframe.git`), **not on Packagist**. It is in neither `composer.json`, nor `composer.lock`, nor `vendor/`. Install policy: **exact tag `v1.3.2` first**, widen to `^1.3` only once CI is green.

**⚠ The single most important fact in this plan.** `v1.3.2` and HEAD (`951e1e88`, `v1.3.2-385-g951e1e88`) differ on three audited facts:
- `temporal/sdk` is **absent from `require` at the tag** but a **hard `require` at HEAD**;
- providers go **5 → 6**;
- `bin/teleframe-worker` **now exists** (absent at the tag).
**Therefore `^1.3` is UNSAFE — widening floats in a hard Temporal require.** The exact-tag policy is load-bearing, not cosmetic.

**Extensions.** Exactly **twelve**, read from the package's `composer.json` at tag `v1.3.2`: `bcmath dom fileinfo gmp hash json libxml mbstring openssl pdo sodium zlib`. Measured in the real CI image (`docker run --rm php:8.3-cli`): only **bcmath** and **gmp** are genuinely absent; the other ten are compiled into the binary. `sodium` needs no enablement there, **but** `/usr/include/sodium.h` does not exist, so a rebuild would need `libsodium-dev` (gmp's shape). `gmp` needs `libgmp-dev`.

**Providers.** **5**, not 6, and only one lives under a `\Providers\` segment — copy-pasting that shape to all five is a **fatal boot error**.

**No worker binary.** There is no `bin/teleframe-worker` at the tag. The workers are `src/Teleframe/Daemon/AccountWorker.php` and `src/Teleframe/Backfill/BackfillWorker.php`. A prior doc asserting the binary ships is a **fabricated claim**.

**Temporal is `require-dev`** at the tag — do **not** budget a Temporal server.

**Platform.** `laravel/framework => ^8.75` (installed `8.83.29`, lock `8.x-dev`), `require.php => ^8.3`, **no `config.platform`**. `^8.75 → ^13.0` is **five majors**. The decision is **already settled and machine-pinned**: `tests/Feature/W352Laravel9StageTest.php:155` `ABANDONED_REHEARSAL_MAJORS = [9,10,11]`, enforced on both the constraint and installed sides (`:231`). `docs/W352-laravel9-stage.md:576` records `1ef3f7a3` reverting `^9`→`^8.75`; `:774` sets the destination at `12.69.0+` or `13.12+/13.30+`. **Big-bang skip, no ladder.** The floor must be **`13.12+`**, not `^13.0`, because advisory `PKSA-3r5d-mb8f-1qw9` covers `>=13.0.0,<=13.9.0` (this advisory was NOT re-measured — mark it as needing confirmation).

**Gate reality.** `tests/Feature/W350PlatformFloorTest.php` (8 tests) asserts the **PHP floor and extensions only — zero Laravel assertions**. It reads only `composer.lock`, so with teleframe absent **it cannot see the twelve extensions at all**, and its gmp pin currently **passes VACUOUSLY** (16 distinct `ext-*` requires in the lock; `ext-gmp` has **0** consumers). So **SP-4's own gate does not currently test the thing SP-4 is about** — that is a defect the plan must fix, not inherit.

**The oracle.** `bin/collected-vs-declared-tests.php` — `declared=3895 collected=3895 LOST=0 EXTRA=0` today. It compares test methods declared on the tree against what PHPUnit collects, and is the only thing that decides whether a stage was real. **Every task in your plan must end with it green.**

**Sibling in progress.** SP-1's naming gate is on branch `refactor/pkg-sp1-naming` (`b5c4486d`) and CI's sodium loop is on `ci/ext-sodium-loop` (`4ceb89ab`) — both pushed, **neither merged**. Cite them as dependencies; do not assume they landed.

## WHAT TO WRITE
Create `docs/superpowers/plans/2026-10-04-sp4-laravel13-teleframe.md`, following the **structure and voice of its siblings** — read `sp2-data-layer-persistence-only.md` and its `.summary/.changelog/.risks/.considerations` companions first and match them. Also update `docs/superpowers/plans/INDEX.md` to include the new plan, following whatever shape that index already uses.

The plan must be **task-ordered and independently executable**, each task carrying: the exact files it owns, the exact command that proves it, and what "done" means. It must cover, in dependency order: the CI fetch path (GitLab token + composer auth + `repositories` entry); the `config.platform` decision; requiring the package at **exact tag `v1.3.2`** with `13.12+` as the floor; the five providers and the boot-error trap; the frozen MadelineProto replacement boundary (`app/MadeLine/MadeLineProto.php`, `app/Http/Controllers/MadeLine.php`, `MADELINE_URL`, and `SmsService::sendViaTelegram`/`sendFinancialNotification` are READ-ONLY); and **strengthening the gate so it actually asserts teleframe's extensions and the Laravel version** — because right now it cannot see either.

Include a **Risks** section that names the `^1.3` Temporal float and the advisory as the two ways this stage goes wrong, and state explicitly that the exact-tag pin is what prevents the first.

## HARD CONSTRAINTS
- **Create only the plan doc(s) and the INDEX entry.** No code, no `composer.json` edit, no `.gitlab-ci.yml` edit, no `composer require`/`update`, no lock change, no CI edit. Another lane owns the fetch path.
- **Do NOT** edit `.worktrees/**`, or `/home/me/Documents/projects/.wt-pkg-line-ci-sodium`.
- Do NOT edit `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`, or any existing plan file other than `INDEX.md`.
- **Every fact must be either cited to a `file:line` or marked UNKNOWN.** Do not assert a version, tag, extension count, provider count or advisory range you cannot point at. If a number came from the measurements quoted above, cite it as measured and say on what.
- Do not run the full test suite. You may run at most 2 individual test files, bounded.
- Work on a branch, never commit to `dev`. Stage explicit paths; never `git add -A`. **After writing any file, run `git diff --stat <path>` and confirm it holds only your change before staging it.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The sibling plan's structure you matched, quoted (its headings).
2. Your new plan's full task list with each task's prove-command, quoted.
3. Every `file:line` citation in your plan, spot-verified by reading at least 5 of them and quoting the check.
4. `git status --short` and `git diff --stat` for each file you created or edited, confirming only yours.
5. The INDEX diff, quoted.
6. An explicit list of every UNKNOWN you marked rather than asserted.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-plan-write`, level L1, rung PLAN, parent `L0-brain-restart`, artifact `docs/superpowers/plans/2026-10-04-sp4-laravel13-teleframe.md`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `docs: the SP-4 execution plan — exact-tag teleframe onto a 13.12+ floor, with a gate that can actually see it`. Report branch and sha.

## REPORT BACK (≤300 words)
- the sibling structure you matched
- your task list, one line per task with its prove-command
- which existing gate is currently blind to SP-4, and the task that fixes it
- your 5 spot-verified citations, quoted
- the INDEX change, quoted
- every UNKNOWN you marked rather than asserted
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
