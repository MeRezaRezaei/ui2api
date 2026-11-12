You are child level **L2**. You own ONE artifact: the `UI2API_DAEMON_PORT` and `UI2API_PROMPTD_PORT` rows in the environment-knob table of `/home/me/Documents/projects/ui2api/AGENTS.md`. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`AGENTS.md`), start time, and that first action's timestamp.

## Context you need
`AGENTS.md` carries a large, carefully-maintained `UI2API_*` knob table: knob, purpose, default, `read at`. It is machine-checked by `test/ci-contract-knob-cites.test.ts` — **read that test first**; your edit must not break it, and it may encode part of what you must change. A sibling lane is editing `AGENTS.md`'s `UI2API_XVFB_DISPLAY` row RIGHT NOW — do not touch that row, and re-read the file immediately before editing so you do not clobber their change.

**Established fact, already proven and recorded in this repo:** the provisioning script reads several knobs into shell locals and uses them **only inside printed messages**. `scripts/ops/install-services.sh` copies the systemd units **verbatim** (`install -m 0644`, no `sed`/`envsubst`/template anywhere). So a knob set in your shell does **not** change what the installed units run.

## THE TWO ROWS
Both knobs are in this exact class. A sibling proved it:

- **`UI2API_DAEMON_PORT`** — read into a shell local in `scripts/ops/provision-ui2api-user.sh`. But `scripts/ops/units/ui2api-chrome.service` hardcodes `Environment=UI2API_DAEMON_PORT=9222` and `--remote-debugging-port=9222`. Provisioning never parameterizes it.
- **`UI2API_PROMPTD_PORT`** — read into a shell local in the same script. But `scripts/ops/units/ui2api-api.service` hardcodes `Environment=UI2API_PROMPTD_PORT=9797`. Same story.

## The subtlety you MUST get right — do not overcorrect
These knobs are **not simply dead**. They are read for real by the running code:
- `UI2API_DAEMON_PORT` is the CDP port the daemon opens and `chrome status` reports (see `src/runtime/chrome-daemon.ts`);
- `UI2API_PROMPTD_PORT` is the port `promptd` binds (see `src/cli.ts`).

So they work when **you start the process yourself** (e.g. `UI2API_PROMPTD_PORT=1234 npx tsx src/cli.ts promptd`), and they are **forced back to the default when the process is started by the provisioned systemd unit**, because the unit's `Environment=` line wins. `CHROME_USER` is the same shape and `AGENTS.md` already describes that kind of nuance elsewhere in the table — match that voice.

**The defect is therefore an omission, not a fabrication:** each row states a purpose that is TRUE for a self-started process and SILENT about the provisioned unit overriding it. An operator who sets the env var, then uses `systemctl`, gets the default port and has no idea why. Write the row so that failure mode is impossible to miss.

## Rules
- Fix ONLY the `UI2API_DAEMON_PORT` and `UI2API_PROMPTD_PORT` rows in `AGENTS.md`. Do NOT touch the `UI2API_XVFB_DISPLAY` row (a sibling owns it), any other row, `test/**`, `src/**`, `scripts/**`, `skills/**`, `docs/**`, `package.json`, or `.brain/**` (except your registry line).
- Do NOT `git add`, commit, or push.
- If `test/ci-contract-knob-cites.test.ts` hardcodes an expectation about these rows, fix it ONLY if the expectation asserts the now-incomplete claim — and say clearly in your report that you touched the test and why. Narrowing a pin is house precedent; deleting one is not.
- Keep the Markdown table structure byte-compatible — the gate parses it. Match neighbouring rows' cell style (dense explanatory prose, em-dashes, bolded consequences).
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. Prove the units hardcode both: `timeout -k 5 30 grep -rnE "UI2API_DAEMON_PORT|UI2API_PROMPTD_PORT|remote-debugging-port" scripts/ops/units/`.
2. Prove the code really reads them at runtime: `timeout -k 5 30 grep -rn "DAEMON_PORT" src/runtime/chrome-daemon.ts | head -5` and `timeout -k 5 30 grep -n "PROMPTD_PORT" src/cli.ts | head -5`.
3. `timeout -k 5 180 npx tsx --test test/ci-contract-knob-cites.test.ts` — must pass; report the real count and the drift/bare-cell figures.
4. `timeout -k 5 180 npx tsx --test test/doc-numbers-truth.test.ts` — must pass.
5. `timeout -k 5 180 npx tsx --test test/prod-supervision-truth.test.ts` and `test/prod-bootstrap-single-source.test.ts` — must pass (they gate this exact unit surface).
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `timeout -k 5 90 npm run check:verbatim:goals 2>&1 | tail -1` — OK.
7. Confirm your rows still parse: `timeout -k 5 30 grep -nE "UI2API_DAEMON_PORT|UI2API_PROMPTD_PORT" AGENTS.md` and check each row's pipe count matches its neighbours.

## Return
Terse: the exact before/after of both rows; your verified answer on whether each knob is honored self-started vs forced by the unit, with `file:line`; whether you touched the test and why; and each verification output. If you conclude a row does NOT need changing, say so with evidence rather than editing it to look productive.
