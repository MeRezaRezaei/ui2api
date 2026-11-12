You are lane `sp4-api-test-repair`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: repair the test regression that the fetch-path commit introduced, and fix the scope assertion that names the wrong host's permission. You must NOT install teleframe, must NOT touch Laravel or composer config, and must NOT spawn subagents.

## THE FAILURE TO REPAIR — a regression from `68ff32a6`, which this orchestrator caused
Commit `68ff32a6` ("build: make the private teleframe package fetchable from CI over the GitLab host") added the `repositories` entry to `composer.json` and the git-credential wiring to `.ci/install-tools.sh`. A sibling lane has since measured that this commit **broke `tests/Feature/W350TeleframeApiTest.php`**, and proved the causation by stashing:

> assertion count **5061 → 6701** across the stash boundary, **the same 2 failures** on both sides of the stash of the doc change, and **stashing `68ff32a6` removes them**.

**Reproduce it yourself before fixing anything.** Run `php artisan test tests/Feature/W350TeleframeApiTest.php` on the current tree and on `68ff32a6`'s parent, and show the 2 failures appear and disappear. If they do not reproduce exactly, **report that instead of fixing** — a regression that cannot be reproduced must not be "fixed" on faith.

**There is also a second, separate defect in the same test:** it asserts a scope `read:packages`, which is a **GitHub** permission. The package is hosted on **GitLab** (`gitlab.pubg-sell.ir/MeRezaRezaei/teleframe.git`), where the equivalent is a project **read** access level, not a GitHub scope name. So the test pins a permission vocabulary that cannot apply to this host.

## WHAT TO DO
1. **Reproduce and diagnose.** Quote the 2 failures in full — the assertion messages and the file:line of each. Establish **what in `68ff32a6` broke them**: most likely a test that asserted the *exact contents* of `composer.json`'s `repositories` (which gained an entry), or one that asserts the package's Packagist metadata (which a `vcs` entry changes), or an assertion that `merezarezaei/teleframe` is absent (it is still absent from `require` and the lock, so verify which). **Name the cause precisely — a fix that makes the symptom disappear without naming the cause is not acceptable here.**
2. **Repair the regression honestly.** A test that pinned an exact `repositories` shape was pinning an implementation detail, not a contract. Fix it to assert the **contract** — that a `vcs` entry exists for the GitLab host — rather than that it is the only entry or that its position/index is fixed. **Do not weaken the assertion into meaninglessness**: it must still fail if the `repositories` entry is removed or pointed at the wrong host. Say explicitly what it now asserts and what would make it red.
3. **Fix the `read:packages` assertion** to the correct GitLab permission vocabulary, with a citation for where that vocabulary comes from. If the correct value depends on the still-open tag decision or on GitLab project permissions you cannot read, **mark it UNKNOWN and make the test assert what you CAN know** (for example, that the doc and the test agree on the host) rather than guessing a scope string.
4. **Also check the assertion count anomaly.** 5061 → 6701 assertions is a large jump. Confirm whether that jump is explained by your stash comparison (a test file being included/excluded) or whether a **test started double-counting** — which would itself be a defect in the gate. Quote the count before and after and explain it.
5. **Prove the repair.** Re-run `W350TeleframeApiTest` → green. Then re-run the oracle `php bin/collected-vs-declared-tests.php` → `LOST=0` exit 0, and `tests/Feature/W350PlatformFloorTest.php` → green. **And prove the repaired assertion still bites:** remove the `repositories` entry on a copy, confirm RED, restore byte-identical.

## HARD CONSTRAINTS
- You may edit **`tests/Feature/W350TeleframeApiTest.php`** only, plus a `.brain/DECISION_LOG.md` entry if this project keeps one (append only, matching the existing `D-` heading style).
- **Do NOT** edit `composer.json`, `composer.lock`, `.gitlab-ci.yml`, `.ci/**`, `docs/**`, `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`, or any other test file.
- **Do NOT** run `composer require`/`update`/`install`, do not install teleframe, do not modify the lock.
- **Do NOT** modify `.worktrees/**`, `/home/me/Documents/projects/.wt-pkg-line-ci-sodium`, `/home/me/Documents/projects/.wt-sp4-plan`, or the branches `refactor/pkg-sp1-naming`, `build/sp4-teleframe-fetch-path`, `build/sp4-lock-rehash`, `ci/ext-sodium-loop`, `docs/sp4-plan`, `docs/sp4-teleframe-truth-repair` — six lanes/branches are live and none is yours.
- **Work on your own branch in your OWN worktree.** The shared main checkout has been moved between branches by other lanes and carries a concurrent workstream's uncommitted files — **do not check out a branch in the main checkout and do not commit there.**
- Stage explicit paths; never `git add -A`. **After writing, run `git diff --stat <path>` and confirm it holds only your change before staging.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The 2 failures **before**, quoted in full with file:line.
2. Proof of causation: the same test on `68ff32a6`'s parent → green, quoted. **If it does not reproduce, say so and stop.**
3. The **named cause** in `68ff32a6`, with the diff hunk that caused it, quoted.
4. Your diff, quoted in full.
5. What the repaired assertion now asserts, and the falsifier that makes it red (entry removed → RED, restored → GREEN), quoted.
6. The `read:packages` fix with its citation, or your UNKNOWN marking.
7. The assertion-count explanation (5061 vs 6701), quoted.
8. After: `W350TeleframeApiTest` green, `LOST=0` exit code, `W350PlatformFloorTest` green — all quoted.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-api-test-repair`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `tests/Feature/W350TeleframeApiTest.php`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `test: the teleframe API gate asserts the contract, not the exact repositories shape — and reads GitLab permissions, not GitHub scopes`. Report branch and sha.

## REPORT BACK (≤280 words)
- the 2 failures quoted, and the reproduction on the parent commit
- the named cause in 68ff32a6, quoted
- your diff, quoted
- what the repaired assertion now asserts, and its falsifier quoted
- the read:packages fix or UNKNOWN marking
- the 5061-vs-6701 explanation
- all three post-repair runs quoted
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
