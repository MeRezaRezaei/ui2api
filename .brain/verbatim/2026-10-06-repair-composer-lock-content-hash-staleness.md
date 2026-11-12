You are lane `sp4-lock-rehash-repair`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: repair the lock staleness that branch `build/sp4-teleframe-fetch-path` introduced, without changing any resolved package version. You must NOT touch Laravel, must NOT install teleframe, must NOT expand, and must NOT spawn subagents.

## THE FAILURE TO REPAIR — measured, not inferred
Commit `68ff32a6` on branch `build/sp4-teleframe-fetch-path` added a `repositories` entry to `composer.json`:
```json
{ "type": "vcs", "url": "https://gitlab.pubg-sell.ir/MeRezaRezaei/teleframe.git" }
```
Measured consequence, quoted from that lane's report:
- `composer validate` on a **pristine** `composer.json` → **exit 0**
- `composer validate` after that edit → **exit 2**
- Cause: the `repositories` entry **stales `composer.lock`'s `content-hash`**, and `.gitlab-ci.yml:96` runs `composer validate`. So that branch, as it stands, would **break CI**.

`composer.lock` itself is currently untouched (`git status --short composer.lock` empty) — the branch is consistent, but the lock is now out of date with respect to `composer.json`.

The previous lane proved the remedy in a throwaway copy and did **not** apply it here, because it was correctly told not to write the lock. **That is your job.**

## WHAT TO DO
1. **Reproduce the failure first.** Check out the branch state (or work from `build/sp4-teleframe-fetch-path`) and run `composer validate` → quote **exit 2** and the exact message. Confirm the lock's `content-hash` disagrees with `composer.json`.
2. **Establish the current tag reality on the GitLab host** — this is a finding the previous lane reported and it changes the plan, so verify it independently: run, from a throwaway directory **outside** the repo, a `composer show --available merezarezaei/teleframe` using the same `repositories` block and a fresh CI-like HOME. **Quote the exact `versions` list.** The previous lane reported GitLab carries **only `v1.3.0`** (and `dev-main`), while the project's plan pins **exact tag `1.3.2`** which it says exists on GitHub only. **If that is right, a `1.3.2` pin will not resolve against this repositories entry** — say so plainly, because it invalidates the plan's stated install policy. Do not change the pin; report it.
3. **Apply the minimal repair: `composer update --lock`.** This refreshes the lock's `content-hash` against the new `composer.json` **without upgrading any package**. Before and after, capture and compare the **full resolved set** — prove that **zero package versions changed** and that the only difference in `composer.lock` is the `content-hash` (plus any metadata the tool legitimately rewrites). Use `git diff composer.lock` and show it is confined to `content-hash`; if anything else moved, **stop and report** — that would mean `--lock` upgraded something, which it must not.
4. **Verify the repair.** `composer validate` → **exit 0**. Then re-run the oracle: `php bin/collected-vs-declared-tests.php` → must print `LOST=0` and exit 0. And `tests/Feature/W350PlatformFloorTest.php` → must stay green (it reads the lock, so a lock rewrite is exactly the kind of change that could disturb it).
5. **Do NOT install teleframe.** `require` is a later step under the exact-tag policy. Leave `require` untouched.

## HARD CONSTRAINTS
- You may modify **`composer.lock` only** (its `content-hash`), plus a decision-log entry if the project keeps one (`.brain/DECISION_LOG.md` — append only, matching the existing `D-` heading style).
- **Do NOT** change `composer.json`, `.gitlab-ci.yml`, `.ci/**`, `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`, or any file on `build/sp4-teleframe-fetch-path` beyond what the lock refresh legitimately rewrites.
- **Do NOT** run `composer require`/`install`, do NOT add `merezarezaei/teleframe` to `require`, do NOT run migrations.
- **Do NOT** modify `.worktrees/**` (`refactor/pkg-sp1-naming`) or `/home/me/Documents/projects/.wt-pkg-line-ci-sodium` (`ci/ext-sodium-loop`) or `/home/me/Documents/projects/.wt-sp4-plan` (`docs/sp4-plan`) — three other lanes own those.
- `dev` carries uncommitted work from a concurrent workstream. **Work on your own branch off `build/sp4-teleframe-fetch-path`** (e.g. `build/sp4-lock-rehash`), and **never commit to `dev`**.
- Stage explicit paths; never `git add -A`. **After writing any file, run `git diff --stat <path>` and confirm it holds only your change before staging it.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. `composer validate` **before**: exit code and the exact staleness message.
2. The lock `content-hash` before and after, quoted.
3. `git diff composer.lock` in full — **must be confined to `content-hash`** (plus legitimate metadata). Quote it and state the changed-line count.
4. The full resolved set compared before/after: **prove zero version changes**. Quote the comparison (e.g. sorted package:version lists diffed, empty).
5. `composer validate` **after**: exit 0. `bin/collected-vs-declared-tests.php`: `LOST=0` + exit code. `W350PlatformFloorTest`: green.
6. The tag reality from step 2: the exact `versions` list, quoted, and your verdict on whether the plan's `1.3.2` pin can resolve.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-lock-rehash-repair`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `composer.lock`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `build: refresh the lock content-hash for the new repositories entry — no package version moved`. Report branch and sha.

## REPORT BACK (≤260 words)
- the reproduced failure, quoted, with exit 2 and the staleness message
- the tag reality, quoted, and whether `1.3.2` can resolve against this entry
- `git diff composer.lock` summarised — confirm confined to `content-hash`
- proof zero package versions changed, quoted
- `composer validate` exit 0 after; `LOST=0`; `W350PlatformFloorTest` green
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
