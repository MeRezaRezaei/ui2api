You are lane `sp4-spike-teleframe-readiness`, LEVEL L2 (READ-ONLY SPIKE), working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L2, do not drift)
You do EXACTLY the spike below and deliver a written readiness assessment. You must NOT edit any file, must NOT install or update any Composer package, must NOT run `composer update`/`require`, must NOT touch the network to fetch the package, and must NOT spawn subagents. Your output is a REPORT.

## WHY THIS SPIKE EXISTS
The package line's next stage is **SP-4: the Laravel 13 platform floor plus the operator's own private PHP package `merezarezaei/teleframe`**, which replaces MadelineProto. I have established the gates in front of it are green (`W350PlatformFloorTest` 8 passed; comparator `LOST=0`). What is **not** established is whether SP-4 is actually *reachable* today.

## WHAT THE PROJECT'S OWN PLAN ALREADY SAYS — verify each, do not trust it
From `docs/superpowers/plans/2026-10-04-ddd-laravel13-teleframe-platform.md` and `.brain/verbatim/2026-10-04-epic-master-list.md`:
- `merezarezaei/teleframe` is a **private GitHub repo, not on Packagist**; verified against tag `v1.3.2`.
- Install policy: **exact tag `1.3.2` first**, widen to `^1.3` only once CI is green — because "a framework migration plus a moving dependency is two variables at once".
- Teleframe "pulls in **twelve** hard requirements" — the first draft wrongly said `ext-gmp`; that is wrong and gmp is separately required by something else.
- `bin/teleframe-worker` **does not exist**; the workers are `src/Teleframe/Daemon/AccountWorker.php` and `src/Teleframe/Backfill/BackfillWorker.php`. The plan flags a prior doc asserting it ships as a **fabricated claim**.
- `temporal/sdk ^2.19` is **`require-dev`**, not required — do not budget a Temporal server.
- "**6** teleframe providers" is wrong; it is **5**, and only one lives under a `\Providers\` segment — copy-pasting that shape to all five is a fatal boot error.
- `dawson/youtube` is **abandoned** on Packagist and its constraint stops at `illuminate/support ^8.0` — relevant because Epic 5 needs YouTube and because ad-video delivery is Aparat-for-`fa` / YouTube-for-`en`.

## YOUR TASK — establish, from the repo and from what is locally available, what SP-4 actually needs
1. **Confirm teleframe is genuinely absent.** `composer.json` require/require-dev, `composer.lock`, and `vendor/` — report exactly what is and is not there.
2. **Report the current platform facts precisely:** `laravel/framework` constraint, `require.php`, any `config.platform`, and what `tests/Feature/W350PlatformFloorTest.php` actually asserts (read it — it is the gate, so its assertions are the definition of "floor green"). Does it assert anything about **Laravel 13**, or only about the **PHP** floor and extensions? That distinction decides whether SP-4's gate is already half-satisfied.
3. **Enumerate the twelve required extensions** as far as the repo records them, and check each against what CI actually installs and what the local PHP has (`php -m`). Name any that are missing locally — that is a real blocker for running anything.
4. **Assess reachability honestly, and say what would have to be true.** Specifically: is the private package reachable from CI (is there a `repositories` entry, an SSH/HTTPS auth path, or a vendored copy)? Is Laravel 13 a **major** jump from `^8.75` — how many majors, and does the plan assume a compatibility layer, a staged floor, or a big-bang switch? Is there a recorded decision anywhere in `.brain/` or `docs/` about the Laravel 13 vs staying on 8 question that already settles it?
5. **Name every honest unknown.** Do not guess a version, a tag, an extension, or a provider count you cannot read from the repo or from a local artefact.

## HARD CONSTRAINTS
- **READ ONLY.** No edits, no `composer require`/`update`/`install`, no `composer.lock` writes, no vendor changes, no network fetch of the private package. If reaching the package requires network access you do not have, **say so** — that is the finding.
- Do NOT modify `composer.json` or `composer.lock`. Do NOT run migrations. Do NOT touch `storage/`.
- Do NOT run the full test suite. You may run at most 3 individual test files, bounded.
- **Never work in or modify `.worktrees/**`** — another lane owns `refactor/pkg-sp1-naming` there and is mid-rebase.
- `dev` carries ~21 uncommitted files from a concurrent workstream; read only, change nothing.
- Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` for any node/tsx command. PHP here is 8.3.33.
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-spike-teleframe-readiness`, level L2, rung PLAN (read-only spike), parent `L0-brain-restart`, artifact `none (report)`, start time (ISO), status `running`. Flip to `done` when you deliver.

## REPORT BACK (≤450 words — this is a readiness assessment, so be complete but dense)
- teleframe presence: composer.json / lock / vendor, with `file:line` or key evidence
- platform facts: framework constraint, require.php, config.platform
- what `W350PlatformFloorTest` actually asserts — PHP floor and extensions only, or Laravel 13 too? Quote the test names.
- the twelve extensions as recorded, and which are missing from local `php -m`
- is the private package reachable from CI? (repositories entry / auth path / vendored copy) — evidence, not inference
- the Laravel 13 distance from ^8.75 and what the plan assumes about the transition
- is there an existing recorded decision on Laravel 13 vs staying on 8? `file:line`
- the honest unknowns, named
- a one-line VERDICT: `SP-4 REACHABLE — <first concrete step>` / `SP-4 BLOCKED — <named blocker>` / `SP-4 PARTIAL — <what is ready, what is not>`

Do not ask questions. Do not re-plan. Do not wait for approval.
