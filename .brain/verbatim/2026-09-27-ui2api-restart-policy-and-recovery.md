Repo: /home/me/Documents/projects/ui2api. Do NOT commit, do NOT run `git add`. Do NOT run `deploy.sh`, do NOT write to `data/`. You MAY run `sudo -n systemctl restart ui2api-api` (the deploy does it constantly) but do NOT restart `ui2api-chrome` or `ui2api-xvfb`. NESTING: you may spawn your own subagents (depth <= 5). Work bounded — ~25 tool calls.

## FILE OWNERSHIP
You own NEW files only: `scripts/ops/restart-policy.sh` and `test/prod-restart-policy.test.ts`.
Do NOT modify `scripts/ops/deploy.sh` (another agent owns it), do NOT modify any existing
unit file in `scripts/ops/units/` (another session changed one and I am handling it), no
`src/**`, no other `test/**`, no `.brain/**`, `docs/**`, `AGENTS.md`, `README.md`,
`package.json`, or CI config. If you think a unit file must change, REPORT it precisely.

## THE FRICTION — a recovery policy that has never been exercised
Measured across five restarts of `ui2api-api`: **`NRestarts=0`**. Every single restart was
deliberate (mine, or the deploy's). So `Restart=always` / `RestartSec=5` — the policy that
is supposed to rescue a crashed service — has **never actually fired once**. Nobody knows
it works, because nothing has ever needed it.

And the failure it would need to catch is silent. Measured today: with the vault owned by
the wrong user, the service answered `GET /health` → `ok: true` and served `/v1/models`
with 22 models for **23 minutes** while every chat site failed with "requires sign-in".
Four failures in the journal, zero alarms. A process that is running and answering is not a
process that is working, and nothing currently tells the difference.

## YOUR TASK
1. **Write `scripts/ops/restart-policy.sh`** — a real, runnable supervisor check. It must:
   - probe the service's MEANINGFUL state, not a constant. Use `GET /health` AND
     `GET /registry` (package count) AND `GET /v1/models` (model count) AND
     `GET /accounts?site=<a chat site>` (at least one usable account). A service that
     answers health but has no visible vault is FAILING, and that is precisely the measured
     incident;
   - distinguish three states and say which is which: healthy / degraded-but-serving /
     dead;
   - have a `--dry-run` default so it never restarts anything without an explicit `--apply`
     (same rule as `tightenVaultModes`, for the same reason: a supervisor that mutates on
     inspection is not a supervisor);
   - bound every probe with a real timeout, and bound the whole run;
   - report each probe's result and the verdict, and exit nonzero when the verdict is not
     healthy;
   - **use `systemctl show ... NRestarts` to actually detect a crash-loop** (a service
     restarting repeatedly is a different problem from a service that is merely wrong, and
     the two need different responses).
2. **Prove the recovery policy fires** — this is the valuable part. You must demonstrate
   that a crash is recovered, not that a policy is written. Find a SAFE way to make
   `ui2api-api` fail once and confirm systemd brings it back: the honest options are to
   temporarily point the service at a bad ExecStart via a `systemctl --runtime` drop-in
   (which you MUST remove afterwards, and you MUST verify removal), or to stop and start
   it. **Never leave the box in a modified state** — prove the drop-in is gone
   (`systemctl cat ui2api-api` shows no drop-in) and that the service is healthy
   (`/health` 200) at the end, and report both. If you cannot do it safely, say so and
   explain — do not fake it.
3. **WRITE THE GATE** in `test/prod-restart-policy.test.ts`, static/text-based so it runs
   on CI with no root: assert the script exists, is `bash -n` clean, defaults to a dry run,
   requires an explicit `--apply` to act, bounds its probes with timeouts, checks NRestarts,
   exits nonzero when unhealthy, and checks the VAULT (not just health).
   - anti-vacuity: it must FAIL if the vault probe is deleted from the script, and if the
     dry-run default is removed. Show both mutation reds.

## RULES
- Leave the box exactly as you found it: three units `active`, `/health` 200, no drop-ins,
   no `--runtime` overrides left behind. VERIFY this and report it.
- Never weaken compiler strictness or edit a tsconfig; `npm run typecheck` stays at 0.
- Report your test file name so I can wire it.
- Every claim from a command you ran. "NOT MEASURED" beats an estimate.

## REPORT BACK
- Lead with: does the crash recovery actually work, yes or no, and how you proved it.
- The three states the policy distinguishes and how.
- The NRestarts measurement, before and after your induced failure.
- Proof the box is clean afterwards (`systemctl cat` + `/health`).
- Every mutation red.
- What still has no recovery path.
- Real counts, both tsc results.
