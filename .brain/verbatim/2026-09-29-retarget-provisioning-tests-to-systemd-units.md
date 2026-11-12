You are an L2 agent. Repo: /home/me/Documents/projects/ui2api. You own EXACTLY ONE file: `test/ui2api-provisioning.test.ts`. Do not touch any other file. You may not spawn further subagents.

IMPORTANT: a previous agent attempt at this exact task produced NO EDIT (the file is still unmodified on disk). Do not stop at analysis. You MUST end with the file actually changed on disk and the test actually passing. If you are running low on turns, prioritise writing the file and running the test over writing a long report.

## Why
A previous fold refactored `scripts/ops/provision-ui2api-user.sh`: the three inline `cat > ... <<EOF` systemd unit heredocs were REMOVED. The units now live ONLY in `scripts/ops/units/{ui2api-xvfb,ui2api-chrome,ui2api-api}.service` and are installed only by `scripts/ops/install-services.sh`. `test/ui2api-provisioning.test.ts` still asserts the OLD inline shape and FAILS 3 of its 8 tests. Retarget those assertions at the real current source of truth, without making them vacuous.

## Your bounds
- WRITE ONLY `test/ui2api-provisioning.test.ts`.
- READ anything.
- Never edit `scripts/**`, `src/**`, `docs/**`, `AGENTS.md`, `package.json`, or any other test file. Other agents are actively editing those right now. If something outside your file is wrong, report it; do not fix it.
- No git add / commit / checkout / stash. Leave other agents' dirty files alone.

## Facts to verify yourself (read the files; do not trust this list)
- `scripts/ops/units/ui2api-chrome.service`: `User=ui2api` (NOT `User=$CHROME_USER`), `Environment=UI2API_DAEMON_PORT=9222`, `Environment=DISPLAY=:99`, `ExecStart=... --remote-debugging-port=9222 --remote-debugging-address=127.0.0.1 --user-data-dir=/home/ui2api/.config/ui2api-chrome about:blank`, `Restart=on-failure`, `RestartSec=3`.
- `scripts/ops/units/ui2api-api.service`: `User=ui2api`, `Environment=UI2API_ATTACH_PORT=9222`, `After=ui2api-chrome.service`, `Wants=network-online.target ui2api-xvfb.service` (there is NO bare `Wants=ui2api-chrome.service` — Chrome is deliberately after-but-not-required so promptd still comes up honestly), `ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js promptd` (the DEPLOYED build, NOT `cli.ts promptd`).
- `scripts/ops/install-services.sh` has `systemctl daemon-reload` and `systemctl enable` (around lines 29-30).
- The provision script now contains NO launch/unit text at all; it delegates, and it contains the words `scripts/ops/units` and `install-services.sh`.
- READ `test/prod-bootstrap-single-source.test.ts` (green, 7/7) and COPY its idiom: `ROOT = join(fileURLToPath(import.meta.url), "..", "..")`, and a reader that THROWS a named error when the target file is missing.

## Required changes

1. **Anti-vacuity is the headline requirement.** The current bug is `s.slice(s.indexOf("ui2api-chrome.service\" <<EOF"))` — `indexOf` returns -1, `slice(-1)` returns the WHOLE FILE, and every downstream assertion is silently vacuous. Add a helper that reads a file and THROWS a named error when it is absent, plus an anchor helper that asserts the anchor index is `> 0` BEFORE any slice. Every retargeted assertion must go through them, so a future refactor produces a LOUD red, never a green.

2. Retarget these three tests to read the real unit files:
   - `"it registers BOTH long-lived services with systemd"`: `daemon-reload` / `enable` now belong to `scripts/ops/install-services.sh`. The `User=` assertions belong on the real units — which deliberately hardcode `User=ui2api` and are no longer parameterized by `$CHROME_USER`. Assert what they really say, and say so in the assertion message.
   - `"the chrome unit exposes CDP for attaching and never self-resurrects"`: read `scripts/ops/units/ui2api-chrome.service` — loopback debug address, the real `--user-data-dir` path, the hardcoded `--remote-debugging-port=9222` (NOT `$DAEMON_PORT`), and the `Restart=on-failure`-and-not-`always` invariant.
   - `"the API unit serves the endpoints other programs call"`: read `scripts/ops/units/ui2api-api.service` — the compiled `/opt/ui2api/dist/cli.js` ExecStart, the `UI2API_ATTACH_PORT=9222` value, ordering after Chrome (`After=`), and the no-`0.0.0.0` invariant. Keep the Wants assertion but write it to match what the file really says about Chrome (ordered after; not required).

3. Add a test that the provision script DELEGATES: it references `scripts/ops/units` / `install-services.sh` and contains no inline unit heredoc. Keep it self-contained — do NOT import from `test/prod-bootstrap-single-source.test.ts`.

4. Preserve the currently-PASSING tests untouched: `bash -n` validity, idempotent user creation, profile seeding, the safety guards and their before-any-write ordering, the documentation test. Do not weaken or delete any to get green.

## Conventions
node:test, `import { test as t, describe as d } from "node:test"`, `import assert from "node:assert/strict"`. TypeScript, 2-space indent, double quotes, semicolons. Keep the file's voice: a prose comment explaining WHY a pin exists, at the pin. This repo treats "a gate that lies" as the worst possible outcome, so say why, not just what. Add a short header note that the unit assertions were retargeted to `scripts/ops/units/` after the single-source refactor and that the old `<<EOF` slice was vacuous.

## Verification you MUST run (real timeouts, from the repo root)
1. `timeout -k 5 300 npx tsx --test test/ui2api-provisioning.test.ts` — must show 0 failures. Paste the `tests` / `pass` / `fail` lines.
2. `timeout -k 5 180 npx tsc --noEmit` — report result.
3. **Anti-vacuity proof (a deliverable):** prove the new missing-file/anchor guards actually throw. Do it with a throwaway script in /tmp (NOT inside the repo) replicating your new helper verbatim, run against (a) a nonexistent path and (b) text whose anchor is absent, showing each named error. Do not modify a real unit file. Leave no scratch file in the repo.

## Report back (keep it short)
- Exact commands + their `tests`/`pass`/`fail` output; tsc result.
- Confirm the file on disk is actually modified (state `git status --short` for that path).
- One line per test changed/added.
- The anti-vacuity proof output verbatim.
- Anything wrong OUTSIDE your file (file:line) that you did not fix.
- Anything you could not verify. Do not claim anything you did not run.
