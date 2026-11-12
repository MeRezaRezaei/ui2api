Repo: /home/me/Documents/projects/ui2api. The live DEPLOYED service is at http://127.0.0.1:9797. Do NOT commit, do NOT run `git add`, do NOT restart any service, do NOT run `deploy.sh`, do NOT write to `data/`. You own NO files — this is an OBSERVATION task. You may create `test/prod-supervision-truth.test.ts`.

## CONTEXT: what was built, and what is still missing
A GitLab CI/CD lane now redeploys the app on every push to main. Proven green once
(pipeline 308: build + verify + deploy all success). It installs to `/opt/ui2api`, restarts
`ui2api-api.service`, and polls `GET /health`, failing the pipeline if health never answers.

Three systemd units exist, all `Restart=always` and boot-enabled:
- `ui2api-xvfb`  (User=ui2api)  Xvfb :99
- `ui2api-chrome` (User=ui2api) the long-lived headed Chrome + profile
- `ui2api-api`    (User=me)     promptd on 127.0.0.1:9797

## THE GAPS I ALREADY KNOW ABOUT — verify each, don't take my word
1. **No rollback.** `scripts/ops/deploy.sh` explicitly does NOT restore the previous release
   if the new one fails its health check. Read the script and confirm.
2. **No alerting.** A service that crash-loops is restarted forever by `Restart=always` and
   nobody is ever told. Confirm there is no notification path.
3. **Health is a liveness check only.** `GET /health` returns ok even when the vault is
   unreachable — which is exactly the bug that shipped: a service that was `health ok`,
   served 33 packages and 22 models, and would have replayed signed-out on every chat site.
   A health check that cannot fail on the failure that actually happened is decoration.

## YOUR TASK
1. **Read** `scripts/ops/deploy.sh`, `scripts/ops/install-services.sh` and the three unit
   files in `scripts/ops/units/`, and report exactly what each does, with `file:line`.
2. **Verify the three gaps above by measurement**, not by reading alone:
   - kill/stop things you are allowed to observe (do NOT stop the service yourself — instead
     report what WOULD happen and why, from the unit's Restart/RestartSec values);
   - determine what `/health` actually checks, by reading the handler, and state precisely
     which failure modes it CANNOT detect. This is the most valuable part of your report.
3. **Test what survives a real restart** — you MAY run `sudo -n systemctl restart
   ui2api-api` (this is safe and the deploy does it constantly), then re-verify:
   `GET /health`, `/registry` package count, `/v1/models` count, and
   `GET /accounts?site=kimi` account count. Report before/after. A restart that loses the
   vault is a production incident, and this is the cheapest moment to catch it.
4. **Write the gate** in `test/prod-supervision-truth.test.ts` that pins the properties that
   must not rot:
   - the three units EXIST, are boot-enabled, and have `Restart=always` (parse the unit
     files — do not shell out to systemctl, so it works on CI);
   - `deploy.sh` health-checks and EXITS NONZERO on failure (a deploy that returns 0 with a
     dead service is the exact bug this lane was built to kill);
   - `deploy.sh` excludes `data/` AND asserts it is absent from the target;
   - anti-vacuity: it must FAIL if the units are missing or `Restart` is not `always` — a
     check that finds nothing because it looked in the wrong place must not report success.

## RULES
- READ-ONLY on the vault and `/opt/ui2api`. One `systemctl restart ui2api-api` is allowed;
  do NOT restart chrome or xvfb, and do NOT run `deploy.sh`.
- Every claim must come from a command you ran. "NOT MEASURED" beats an estimate.
- `npm run typecheck` must stay at 0 errors.

## REPORT BACK
- Lead with: **what failure modes can this system NOT currently detect or recover from?**
- The three units and what each does, `file:line`.
- Precisely which failures `/health` cannot see.
- The restart before/after numbers.
- Your gate: real `tests`/`pass`/`fail` + a mutation red.
- The single highest-value supervision change you would make, and why.
