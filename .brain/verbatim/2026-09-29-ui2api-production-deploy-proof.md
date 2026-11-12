Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5). Do NOT commit, do NOT run `git add`. Do NOT run `deploy.sh`. You MAY run `sudo -n systemctl restart ui2api-api` (the deploy does it constantly) and you MAY run `sudo -n ./scripts/ops/deploy.sh` ONCE, at the end, as the end-to-end proof.

## FILE OWNERSHIP
You own NO existing file. You may create `test/prod-e2e-deploy-proof.test.ts` and reports under `scripts/audit/`.

## THE OPERATOR'S ASK, verbatim intent
*"we must make sure the full cd from git lab works and replaces our installed thing plus the full preconditions of os level chrome separate user and whatever is needed."* So: prove the WHOLE chain, from a push to a running service, by observation. The deploy lane proved green once (pipeline 308) but a great deal has changed since — the unit now runs `/opt/ui2api/dist/cli.js` as `ui2api`, the vault was chowned to `ui2api`, `/health` now computes `ok`, and the rollback path was rewritten. **None of that has been proven end to end.**

## YOUR TASK — measure, in this order
1. **OS-level preconditions, individually, by real probe.** Do not read a checklist; probe each and record the real value:
   - the dedicated user: `id ui2api` — exists, uid, home, and that it OWNS the vault (`stat` on `data/`);
   - Chrome: which binary the daemon would actually use, its version, and that a headed browser really is headed (`DISPLAY` set, Xvfb up, `headlessDegraded:false` from `/status`);
   - the persistent Chrome: is `ui2api-chrome.service` active, is its CDP endpoint answering, and **does the profile directory belong to `ui2api`**;
   - `Xvfb` on :99 alive;
   - the vault: readable BY the `ui2api` user (this is the check that cost 23 minutes of silent breakage when it failed), and how many accounts are usable;
   - the deploy target: `/opt/ui2api` exists, is owned by `ui2api`, has a `dist/cli.js`, and contains **NO `data/`** (that assertion is the credential-leak guard).
2. **Prove the deploy REPLACES the installed thing.** Take the sha the running tree corresponds to, then run `sudo -n ./scripts/ops/deploy.sh` ONCE and re-measure: does the deployed tree now match HEAD, was the service restarted (note the pid before/after), and does `/health` come back with the NEW computed payload (it should now carry `counts` and `vault` blocks — if it still returns a bare literal `ok:true`, the running service is STALE and that is the headline finding).
3. **Prove a restart/redeploy survives.** Restart `ui2api-api`, re-verify health, registry package count, `/v1/models` count, and account visibility for a chat site. A service that comes back without its vault is a production incident.
4. **Run the real prompt.** `curl -s -m 240 -X POST http://127.0.0.1:9797/prompt -H 'content-type: application/json' -d '{"site":"duckduckgo","prompt":"Reply with exactly: E2E-PROOF"}'`. Report the ACTUAL body. This is the only measurement that proves the product rather than the plumbing. If it fails, report the server's own error text — do not interpret it as anything else.
5. **Report every gap you could not close yourself**, and which of them need the operator (e.g. logging into a site in the `ui2api` Chrome).

## WRITE `test/prod-e2e-deploy-proof.test.ts` (static/parse where possible, so it runs on CI)
Assert the properties that must not rot: the three unit files exist, the daemon ExecStart is the compiled `/opt/ui2api/dist/cli.js` and NOT `npx tsx`; the deploy target is `/opt/ui2api`; `deploy.sh` asserts `$TARGET_DIR/data` is absent; `deploy.sh` health-checks and exits nonzero. Anti-vacuity: it FAILS if the daemon ExecStart regresses to the checkout, and if the vault-absence assertion is removed. Show both reds.

## RULES
- Do NOT change any configuration, token, or unit. Do not write to `data/`. Do not log into any site.
- Every number from a command you ran. "NOT MEASURED" beats an estimate.
- `npm run typecheck` stays at 0. Do not run the full suite.

## REPORT BACK
- Lead with one line: does the full chain work — push/ci/deploy/restart/prompt — YES or NO, and where it breaks if not.
- The precondition table, every row with a REAL probed value.
- Before/after of the deploy: sha, pid, and the `/health` payload shape.
- The restart-survival numbers.
- The actual prompt body you received.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What still needs the operator, precisely.
