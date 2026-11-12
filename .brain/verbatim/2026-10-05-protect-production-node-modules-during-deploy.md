You are lane `l1-deploy-symlink-trap`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (shell, TypeScript tests).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the deploy script must not be able to delete the production `node_modules`. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE DEFECT — a real incident, caught only by luck
`scripts/ops/deploy.sh` excludes `node_modules/` from the rsync that syncs the built tree to `/opt/ui2api`:

```
rsync ... --exclude 'node_modules/' ...
```

**`--exclude 'node_modules/'` does NOT match a symlink.** A lane symlinked `node_modules` into its deploy worktree to avoid a second `npm ci`; rsync's `--delete` then treated the destination's real `node_modules` as excluded-by-no-match garbage and **gutted `/opt/ui2api/node_modules`**. The deploy aborted at step 1 under `set -e` — *before any restart* — and the re-run's `npm ci` restored it. **No outage, and only by that ordering.**

That ordering is not a property anyone can rely on: the script's own `set -e` is the only thing that turned a production incident into a non-incident, and a one-line reordering would have taken `/opt/ui2api` down. Fix the trap, not the luck.

## WHAT TO DO
1. **Read `scripts/ops/deploy.sh` in full first.** Understand exactly what it syncs, in what order, what it excludes, and where `set -e` sits relative to the rsync and the restart. **Establish whether the restart really does come after the sync**, and quote the line numbers — if the safety was accidental rather than designed, say so, because that changes the fix.
2. **Fix the exclusion so a symlink cannot slip past it.** A pattern without the trailing slash matches the symlink itself. Check every other `--exclude` in the same script for the same trailing-slash mistake, and in any sibling deploy/sync script the repo owns.
3. **Make the destruction impossible, not merely unlikely.** The rsync `--delete` is the dangerous primitive. Consider whether the deploy needs `--delete` at all for paths it must not own, and whether an `--delete-delay` or an explicit ownership boundary makes the failure mode structural rather than order-dependent. **Choose a shape and justify it** — the test is whether a mistake in a *worktree* can ever damage *production*, and the answer must be no regardless of step order.
4. **Make the damage detectable.** If `/opt/ui2api/node_modules` were emptied on a machine with no network, what would the operator see? The script should fail loudly and early if the destination is not in the state it expects to find it in — **before** it syncs, not after.
5. **Prove it.** A falsifier is required: in a **scratch directory that is not `/opt/ui2api`**, create the exact hazard (a symlinked `node_modules` in the source) and show the deploy's sync step no longer removes the destination's real `node_modules`. Compare OLD behaviour vs NEW, quoted. **Never run the destructive case against `/opt/ui2api`.**

## HARD CONSTRAINTS
- You may edit `scripts/ops/deploy.sh`, sibling deploy/sync scripts under `scripts/`, and tests.
- **DO NOT RUN `deploy.sh` against `/opt/ui2api`.** The production daemon is live and other lanes may be using it. Falsify in a scratch directory only. If you conclude a deploy is needed, say so in your report instead of doing it.
- NEVER delete, move, or write to `/opt/ui2api/**`. Read-only there. NEVER touch `data/**`.
- DO NOT edit `package.json` (contested), `src/**` (other lanes are active), `test/error-redaction.test.ts`, `test/no-internal-error-echo.test.ts`, `test/round-trip-record-truth.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/ssrf-origin-pinning.test.ts`.
- If you create a test file, **report its name — I own `package.json` registration.** A committed test that no script runs fails `gate-wiring` R4/R5.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.
- Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp`.

## VERIFICATION — quote the REAL output
Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` if you touched any TS; state whether you did.
2. **The falsifier, in a scratch dir, OLD vs NEW, quoted.** Show the destination `node_modules` surviving the sync in the NEW script, and being removed by the OLD one (you can invoke rsync directly with the old pattern rather than running the old script).
3. **The order proof:** quote the `deploy.sh` lines showing the sync and the restart, and state whether the safety was designed or accidental.
4. Any test you added or extended, with its exit code.
5. Anti-vacuity: your new test/exclusion must FAIL if the widening is reverted. Prove it, restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-deploy-symlink-trap`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `scripts/ops/deploy.sh` + any sibling sync script + your test, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `ops: a symlinked node_modules can no longer make the deploy delete production's own`.

## REPORT BACK (≤250 words)
- the true order in deploy.sh, quoted, and whether the safety was designed or accidental
- every trailing-slash exclude you found repo-wide
- the shape you chose and why a worktree mistake can now never damage production
- the OLD-vs-NEW falsifier, quoted
- the early damage detection you added
- any test you added (and its name, for package.json registration) + exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
