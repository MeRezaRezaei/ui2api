You are lane `pkg-line-ci-sodium`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: make CI install every PHP extension the SP-4 package line will require. You must NOT install the package, must NOT touch Laravel, must NOT expand, and must NOT spawn subagents.

## THE FINDING — a real, measured CI gap
A read-only spike verified the private package `merezarezaei/teleframe` (local clone at `/home/me/Documents/projects/teleframe`, tag `v1.3.2`) requires **exactly twelve** extensions, read from its `composer.json`:
`bcmath dom fileinfo gmp hash json libxml mbstring openssl pdo sodium zlib`

**All twelve are present in the local `php -m` — zero missing locally.** But CI builds this list:

`.ci/install-tools.sh:140`
```bash
for ext in bcmath mbstring dom gd sockets gmp; do
```

**`sodium` is absent from that loop.** So the moment teleframe enters the lock, CI has no path to build the one extension it needs that the loop does not cover. `sodium` is bundled with PHP since 7.2 but must be enabled at build time, so it is a real build-time dependency, not a no-op.

Note the loop is a superset-plus: it already builds `gd` and `sockets`, which teleframe does **not** require (other locked packages do). **Do not remove those** — the loop serves the whole lock, not one package.

## WHAT TO DO
1. **Read `.ci/install-tools.sh` in full around the extension loop** (roughly lines 120-160) and understand the shape: the self-contained ones, the `gd` special case, the `gmp`-needs-`libgmp-dev` case and why it is built after the `libgmp-dev` install. Your addition must match that structure and its commenting discipline (the file explains *why* gmp is ordered where it is — do the same for sodium).
2. **Add `sodium` to the loop.** Before you do, **verify from the PHP source of truth on this box** whether `sodium` is bundled-and-enable-able or needs a library prerequisite like gmp's `libgmp-dev`. Check: `php -i | grep -i "Configure Command"` for `--enable-sodium`, and `php -m` for the module name. **If sodium needs no external library, say so in the comment** — that is exactly the distinction the existing gmp comment documents, and getting it wrong would send the next reader chasing a header that is not needed.
3. **Also check the other ten against the loop, and report the whole picture.** The spike named twelve; the loop has six. Which of the twelve are *not* in the loop, and for each, is it bundled-with-PHP (so nothing to do) or does it need a build step? `fileinfo`, `hash`, `json`, `libxml`, `openssl`, `pdo` are typically always-on — **verify, do not assume.** Produce a table. If some genuinely need adding, add them; if they are always-on, say so with the evidence and leave the loop alone.
4. **Prove the loop still works and is still a superset.** The guard is `tests/Feature/W350PlatformFloorTest.php` — specifically its assertions `testEveryExtensionRequiredByALockedPackageIsInstallableInCi` and `testGmpIsInstalledByTheCiToolchain`. **Run it before and after** and quote both.

## A SECOND FINDING YOU MUST NOT SILENTLY "FIX"
The spike found that **W350's gmp pin currently passes VACUOUSLY**: nothing in the present `composer.lock` requires `ext-gmp` (16 distinct `ext-*` entries; gmp required by none), so the loop entry is forward-provisioning. Its message (`install-tools.sh` ~:308 and the test's own text) **attributes gmp to teleframe** — the spike's words: *"the attribution is history, not a live requirement."*

**Report this, do not unilaterally rewrite the attribution.** Correcting a comment that may be load-bearing for someone else's reasoning is a judgement, and the honest move is to state what is true now (nothing in the lock needs gmp; teleframe's absence is why) and let the operator or a lane with the full history decide. **Do not delete the gmp entry** — it is forward-provisioning for a package that is about to arrive.

## HARD CONSTRAINTS
- You may edit **only `.ci/install-tools.sh`** and, if you add tests, a test file you report the name of.
- **Do NOT** edit `composer.json`, `composer.lock`, `.gitlab-ci.yml`, `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`.
- **Do NOT** run `composer require`/`update`/`install`, do not install teleframe, do not add any Composer package. **This lane is CI provisioning only.**
- **Do NOT** modify `.worktrees/**` — another lane owns `refactor/pkg-sp1-naming` there and is mid-rebase.
- `dev` carries uncommitted files from a concurrent workstream. **Work on a branch, never commit to `dev`.** Verify `.worktrees/` is git-ignored, create your own worktree if that is the project convention, or work on a branch in place — but never on `dev` itself.
- `app/MadeLine/MadeLineProto.php`, `app/Http/Controllers/MadeLine.php`, and `SmsService::sendViaTelegram`/`sendFinancialNotification` are frozen and read-only.
- Stage explicit paths; never `git add -A`. **After writing any file, run `git diff --stat <path>` and confirm it holds only your change before staging it.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. `W350PlatformFloorTest` **before** your change: quoted, and state which of its 8 assertions touch extensions.
2. The evidence for how sodium is enabled here: `php -i | grep -i "Configure Command"` (the sodium-relevant part) and `php -m | grep -i sodium`, quoted.
3. The twelve-vs-loop table: each of teleframe's twelve, whether the loop covers it, and whether it needs a build step (with evidence for the always-on ones).
4. Your edit: `git diff .ci/install-tools.sh`, quoted in full.
5. `W350PlatformFloorTest` **after**: quoted, still green.
6. **Shell lint the file you changed** — `bash -n .ci/install-tools.sh` → exit 0. Quote it. A syntax error in CI provisioning is exactly the failure this lane could cause and must not.
7. The vacuous-gmp finding, stated as a report item with your evidence.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `pkg-line-ci-sodium`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `.ci/install-tools.sh`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `ci: install ext-sodium — teleframe requires it and the loop never built it`. Report branch and sha.

## REPORT BACK (≤280 words)
- the twelve-vs-loop table, with evidence for the always-on ones
- how sodium is enabled here, quoted, and whether it needs a library prerequisite
- your diff, quoted
- `bash -n` exit code
- `W350PlatformFloorTest` before and after, quoted
- the vacuous-gmp report item
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
