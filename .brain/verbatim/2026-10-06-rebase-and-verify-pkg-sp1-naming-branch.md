You are lane `pkg-line-sp1-rebase-land`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: get branch `refactor/pkg-sp1-naming` current with `dev` and re-prove it green. You must NOT start SP-4, must NOT add features, and must NOT spawn subagents.

## WHY — the branch is stale and its proof is therefore stale too
The branch was cut from `455a8152` and now sits at `f8957e1d`:
- `e2c644f5` — the fix: `tests/Support/NamingCensus.php` + `tests/Feature/Ddd/NamingConventionTest.php`
- `f8957e1d` — `.brain/DECISION_LOG.md` entry `D-2026-10-06-sp1-naming-gate-false-positive`

**`dev` has moved twice underneath it, from a concurrent workstream:**
`455a8152` → `f9340a57` ("plain_page() for blades with no component, and convert 134 call sites") → `b895bbe9` ("seed admin prefs from AdminPrefs and read the panel middleware's shares").

So the green proof I took (`NamingConventionTest` 10 passed, `QueryContainmentTest` 9 passed, `LayerDependencyTest` 12 passed/2 incomplete, `W350PlatformFloorTest` 8 passed, comparator `declared=3895 collected=3895 LOST=0`) was taken against a base that **no longer exists**. **A green run on a stale base is not a green run.**

## CRITICAL HAZARD — read before touching git
`dev` currently carries **~21 uncommitted modified files** from that concurrent workstream, mostly under `app/`. **Never merge, rebase, reset, stash, or checkout anything in the main checkout** — you would destroy another agent's in-flight work. The stale `:313` line-number cites in `NamingCensus.php` comments are a known hazard too: after a rebase the lines move, and a cite must be re-derived by reading the file, never by shifting a number.

Work **only** inside the existing worktree `/home/me/Documents/projects/pubg-sell.ir/.worktrees/sp1-naming`.

## WHAT TO DO
1. **Record the drift precisely, before changing anything.** In the worktree: `git log --oneline 455a8152..dev` (or the current `dev` tip), and `git diff --stat 455a8152..dev -- tests/Support/NamingCensus.php tests/Feature/Ddd/NamingConventionTest.php .brain/DECISION_LOG.md`. **If `dev` touched any file the branch also touches, say so loudly — that is a real conflict and must be reported, not silently resolved.**
2. **Establish whether the other workstream's commits affect the naming census at all.** `f9340a57` converted 134 Blade call sites and `b895bbe9` seeded admin prefs — neither sounds naming-related. **Prove it** rather than assuming: if `app/helpers.php` still exists, is still in `autoload.files`, and still declares no class, the fix's premise is intact.
3. **Rebase the branch onto the current `dev` tip** (in the worktree). If the rebase conflicts, **stop and report the conflict** — do not resolve it by discarding either side.
4. **Re-derive the line-number cites.** `NamingCensus.php` comments carry `:139` and `:313`. After the rebase, read the file and confirm those numbers still point at the right constructs; if they moved, **re-point them by reading**, and say which moved.
5. **Re-run every gate, each SEPARATELY** — `php artisan test` with multiple paths executes only the FIRST path, which is a trap I already hit once:
   - `tests/Feature/Ddd/NamingConventionTest.php`
   - `tests/Feature/Ddd/QueryContainmentTest.php`
   - `tests/Feature/Ddd/LayerDependencyTest.php`
   - `tests/Feature/W350PlatformFloorTest.php`
   - `php bin/collected-vs-declared-tests.php` → must print `LOST=0` and exit 0
6. **Prove the fix is still load-bearing after the rebase** — the false positive must not have come back, and the gate must still catch a real violation. Re-plant a mis-named class in the worktree, confirm RED, remove it, and confirm `git status --short` is clean for it.
7. **Push the branch** (`git push -u origin refactor/pkg-sp1-naming`). **Do NOT merge into `dev`.** Landing is a separate, deliberate act and `dev` is dirty with another workstream's files.

## HARD CONSTRAINTS
- You may edit only `tests/Support/NamingCensus.php`, `tests/Feature/Ddd/NamingConventionTest.php`, `.brain/DECISION_LOG.md`, and `tests/Feature/Ddd/*.php` **if** the rebase proves a stale cite.
- **Do NOT** edit `composer.json`, `config/*`, `routes/*`, `app/**`, `database/**`, `bin/**`, `storage/**`, or anything under `.worktrees/` other than the branch you own. **Do NOT** run migrations.
- `app/MadeLine/MadeLineProto.php`, `app/Http/Controllers/MadeLine.php`, and `SmsService::sendViaTelegram` / `sendFinancialNotification` are **frozen and read-only** per the project's MASTER plan.
- Stage explicit paths; never `git add -A`. **After writing any file, run `git diff --stat <path>` and confirm it holds only your change before staging it.**
- Do not add Composer packages — this is a test-gate line, not adoption work.
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The drift list and the per-file diffstat from step 1.
2. Proof the premise survived: `app/helpers.php` still present, still in `composer.json` `autoload.files`, still declaring zero classes.
3. The rebase outcome — clean, or the exact conflict.
4. Every one of the four gate runs, quoted separately, plus the comparator line and its exit code.
5. The load-bearing proof (false positive absent, real violation still caught), quoted.
6. Final `git status --short` in the worktree, proving no scratch file survived.
7. The pushed branch name and remote ref.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed it): agent id `pkg-line-sp1-rebase-land`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `branch refactor/pkg-sp1-naming`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## REPORT BACK (≤300 words)
- the drift, quoted, and whether any file the branch touches was also touched by `dev`
- proof the fix's premise survived the rebase, quoted
- the rebase result — clean or the exact conflict
- any cite that moved and how you re-pointed it
- all four gate runs quoted separately, plus `LOST=0` and exit code
- the load-bearing proof, quoted
- branch + push confirmation
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
