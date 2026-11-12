You are child level **L2**. You own ONE artifact: an audit of the OPS SHELL SCRIPTS in `/home/me/Documents/projects/ui2api/scripts/ops/` for the silent-no-op defect class, plus fixes for what you prove. Report-first.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`scripts/ops/*.sh` audit), start time, and that first action's timestamp.

## The defect class — proven twice in this repo, in BOTH languages
1. **Shell:** `scripts/ops/provision-ui2api-user.sh` read `UI2API_XVFB_DISPLAY`,
   `UI2API_DAEMON_PORT` and `UI2API_PROMPTD_PORT` into shell locals and consumed them
   **only inside printed messages**, while `install-services.sh` copies the unit files
   verbatim and hardcodes the values. Documented as configurable; they could not configure
   anything. An operator exporting one and then using `systemctl` got the default, with
   nothing saying why.
2. **TypeScript:** `ui2api generate --acp` was parsed, read nowhere, exited 0 — a
   **fabricated success**. And `vault tighten --dry-run` was parsed and read nowhere, so
   `--apply --dry-run` silently APPLIED permission changes to files holding real cookies and
   Bearer tokens.

> The shape, stated once: **a value that is accepted, carried, and then does nothing** —
> or, worse, is reported back to the operator as if it were in effect.

## The scripts in scope
`scripts/ops/deploy.sh`, `install-services.sh`, `launch-ui2api-chrome.sh`,
`provision-ui2api-user.sh`, `restart-policy.sh`, `resume-state.sh` — read them all.

## What to look for, per script
1. **Env vars read into a local and never used** for effect (only printed / only echoed back).
2. **Env vars whose default is a lie** — the default does not match what the code then does.
3. **CLI flags parsed but never read** — the shell twin of the `--acp` defect. `restart-policy.sh` parses several flags; check each one is actually consumed.
4. **A flag that overrides a value in a way that silently does not reach its destination** — e.g. a `--base-url` computed into a local and then not exported into the sub-invocation that needs it. This is the shell equivalent of a message-only read, and it is the most likely thing you will find.
5. **A value echoed back to the operator in a sentence that asserts the opposite** — the exact shape already fixed in the provision script's `say`.

## Already-verified — do NOT report these as defects
I already traced them; all are LIVE and correct:
- `deploy.sh`: `UI2API_PROMPTD_PORT` → `API_PORT` → a live health-check URL; `UI2API_CHROME_USER` → `CHROME_USER` → `id -u`, `chown`, `sudo -u`.
- `restart-policy.sh`: `UI2API_BASE_URL` → `BASE_URL`, overridable by `--base-url`, and **exported into the sub-invocation** at the line that passes `BASE_URL="$BASE_URL"`.
- `launch-ui2api-chrome.sh`: `UI2API_OS_USER` → `RUN_AS` → `sudo -u`; `UI2API_USER_DATA_DIR` → `CHROME_PROFILE_DIR` → `--user-data-dir`.

A crude `grep -c` suggests those vars "appear once" — they appear once because they are assigned to a differently-named local that IS consumed. **That is the trap this audit exists to avoid: prove a defect by tracing, never by counting.**

## Deliverable — REPORT FIRST, then fixes
**Lead with a table**: script · variable/flag · LIVE / MESSAGE-ONLY / DEAD / AMBIGUOUS · the trace evidence. That table is the deliverable; fixes follow from it.

For each real defect, apply the minimal honest fix: make it fail loudly with a named message naming the real path (matching the house style already in the provision script), or wire it if wiring is trivially correct and unambiguously intended. **If a value is genuinely only informational, say so in a comment so the next reader does not re-investigate it** — that alone converts a silent trap into a documented one.

## Rules
- **Shell scripts provision and restart LIVE services on this box.** `set -euo pipefail` discipline must hold. Every changed line must be a message string, a comment, or a guard that refuses — nothing else, unless you are fixing a proven dead flag, in which case change the minimum and prove it with a real invocation.
- **Do NOT run any script that mutates this machine** — no provisioning, no `systemctl`, no deploy, no restart, no `install -m` into `/etc`. Verification must be read-only or a `--help`/dry-run path that cannot act. `bash -n` on every file you touch is mandatory.
- Do NOT edit `src/**`, `test/**`, `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, or `scripts/ci/**`.
- Do NOT `git add`, commit, or push.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `bash -n` clean on every script you touched.
2. `timeout -k 5 30 git diff -U0 scripts/ops/` — show it; classify every changed line as message / comment / guard.
3. For every fix: the real invocation output proving the new behavior (exit code + message), plus proof the script still works on its normal path.
4. Prove you did not break the live ones: re-trace each of the five already-verified items above and confirm they still resolve.
5. `timeout -k 5 200 npx tsx --test test/prod-supervision-truth.test.ts` · `test/prod-bootstrap-single-source.test.ts` · `test/ui2api-provisioning.test.ts` · `test/chrome-daemon-reuse.test.ts` · `test/prod-restart-policy.test.ts` · `test/knob-effect-truth.test.ts` — all pass, real counts.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.

## Return
Terse, table-first. For each defect: what it is, the trace that proves it, the fix, and the invocation output. State plainly which suspects you proved LIVE — that is half the value, because it stops the next auditor re-walking them. If you find nothing beyond the already-fixed, say so with the table as evidence. Do not end mid-sentence.
