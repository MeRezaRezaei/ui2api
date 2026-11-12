Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5). Do NOT commit, do NOT run `git add`. Do NOT run `deploy.sh`, do NOT write to `data/`.

## FILE OWNERSHIP
You own `scripts/ops/deploy.sh` and you may create `test/prod-rollback-rebuild.test.ts`. No other file.

## A REAL GAP IN THE ROLLBACK, FOUND BY THE AGENT THAT WROTE IT
The rollback path in `deploy.sh` restores the PREVIOUS RELEASE, but it **does not rebuild**, and the stage rsync excludes `dist/`. So the first real rollback would restore a tree whose `dist/` was deleted by the stage copy — the restored service would come back needing a build it never runs. The rollback would then be "restored, still broken".

Verify that reading of the code yourself first. If it is right, fix it:
- the restore must be able to come back to a WORKING tree: after `mv`ing the broken tree aside and re-syncing, it must run the same `npm ci` + `npm run build` the stage path runs — bounded, and reported;
- it must not become a loop: the rebuild happens ONCE inside the restore, and the restore is not re-entered;
- it must still be loud (`ROLLBACK OK` / `UNPROVEN` / `FAILED`) and still exit nonzero on a failed deploy;
- it must still be unable to touch the vault: the `data/` excludes and the
  `$TARGET_DIR/data` absence assertion must survive in BOTH the stage and the restore path.
  Audit every rsync and every build invocation for that.
- **Do not weaken** `set -euo pipefail`, the nonzero exit on failure, or build-before-switch.

## WRITE `test/prod-rollback-rebuild.test.ts` (static/text, no root, runs on CI)
Assert:
- the restore path performs a BUILD, not just a copy;
- the restore cannot re-enter itself (no recursion / no loop construct around it);
- every rsync still excludes `data/` AND every one asserts the vault is absent;
- a failure still exits nonzero;
- anti-vacuity: it FAILS if the restore's build line is deleted, and if a `data/` exclude is
  dropped. Show both mutation reds.

## RULES
- Never run `deploy.sh` against the real box. Never touch `/opt/ui2api` or `data/`.
- `bash -n scripts/ops/deploy.sh` must stay clean; `npm run typecheck` stays at 0.
- Report the test file name for wiring.

## VERIFY
- `tests`/`pass`/`fail` + one mutation red per guarantee
- `npx tsc --noEmit` and `npm run typecheck` → clean
- `bash -n scripts/ops/deploy.sh` → clean

## REPORT BACK
- Lead with: after your change, does a failed deploy leave a WORKING previous release, yes or no, and how you know.
- The bounds on the rebuild, and why it cannot loop.
- Proof the vault is still untouchable on both paths.
- Both mutation reds, real output.
- What is still unprotected.
- Real counts.
