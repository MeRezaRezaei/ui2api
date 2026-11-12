Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5). Do NOT commit, do NOT run `git add`. Do NOT run `deploy.sh`, do NOT run `provision-ui2api-user.sh`, do not restart services, do not write to `data/`.

## FILE OWNERSHIP
You own `scripts/ops/provision-ui2api-user.sh` and you may create `test/prod-bootstrap-single-source.test.ts`. No other file.

## THE TRAP I JUST MEASURED — this is your task
There are now **TWO sources of truth for the systemd units**, and one of them silently destroys the other:

- `scripts/ops/units/ui2api-{xvfb,chrome,api}.service` — the current, correct definitions. `ui2api-api.service` runs `node /opt/ui2api/dist/cli.js promptd` as `User=ui2api` with `UI2API_DATA_DIR` pointing at the vault. This is what the GitLab `deploy` job installs via `install-services.sh`.
- `scripts/ops/provision-ui2api-user.sh` — lines ~100, ~122, ~160 still `cat > "$UNIT_DIR/ui2api-*.service"` with its OWN inline heredocs. Its `ui2api-api.service` has **`WorkingDirectory=$REPO_DIR`** and **`ExecStart=/usr/bin/env npx tsx $REPO_DIR/src/cli.ts promptd`**.

**So anyone who runs the documented first-time bootstrap silently reverts the service to running out of a git checkout** — which is precisely the stale-daemon failure the whole deploy lane was built to eliminate, reintroduced by the very script the docs tell a new operator to run first. `docs/DEPLOY.md` step 1 is exactly that script.

## YOUR TASK
1. **Make `scripts/ops/units/` the SINGLE source of truth.** Remove the inline unit heredocs from `provision-ui2api-user.sh` and have it call `scripts/ops/install-services.sh` instead (or install the unit files from `scripts/ops/units/` directly). Keep the user/profile creation it does — that is its real job and it is not duplicated anywhere.
2. **Do not change what the units DO.** `scripts/ops/units/*.service` is correct and shipped; the goal is only to stop the second definition. The API must keep running `/opt/ui2api/dist/cli.js` as `ui2api` with the vault env — that is the state that works.
3. **Preserve everything the provision script legitimately does:** create the `ui2api` user, seed the Chrome profile, the `${CHROME_USER:-...}` throwaway-user test path, `--no-systemd`, and its final report. It must stay idempotent and must still be safe to re-run.
4. **Make the divergence IMPOSSIBLE to reintroduce.** `test/prod-bootstrap-single-source.test.ts` (static/text, no root, runs on CI) must assert:
   - no script writes a `ui2api-*.service` unit by any heredoc/inline write — there is exactly ONE definition, in `scripts/ops/units/`;
   - no `ExecStart` anywhere in the repo runs `npx tsx` or points at a git checkout for the daemon — the single permitted daemon ExecStart is the compiled `/opt/ui2api/dist/cli.js`;
   - `provision-ui2api-user.sh` delegates to `scripts/ops/units/`;
   - anti-vacuity: it FAILS if the inline heredoc is restored, and if a `npx tsx` daemon ExecStart reappears. Show both mutation reds, and assert each mutation is LOAD-BEARING (the mutated text actually changed).
5. **Check for the same class of bug elsewhere**: any OTHER place in the repo that duplicates a unit, a port, or a path that `scripts/ops/units/` or `deploy.sh` owns. Report what you find.

## RULES
- `bash -n scripts/ops/provision-ui2api-user.sh` and `bash -n scripts/ops/install-services.sh` must stay clean.
- `npm run typecheck` stays at 0. Do not edit a tsconfig. Do not run the full suite.
- Never actually run the provision script or restart anything.
- Report your test file name for wiring.

## VERIFY
- `tests`/`pass`/`fail` + both mutation reds
- `bash -n` on both scripts → clean
- `npx tsc --noEmit` and `npm run typecheck` → clean
- Confirm by reading that a fresh operator following `docs/DEPLOY.md` step 1 can no longer revert the service.

## REPORT BACK
- Lead with: after your change, can the documented bootstrap still silently revert the service? YES or NO.
- What you removed and what you made it delegate to.
- The single-source gate: `tests`/`pass`/`fail` + both mutation reds.
- Any OTHER duplicate-definition you found.
- Real counts.
