You are an L2 agent. Repo: /home/me/Documents/projects/ui2api. You own EXACTLY ONE file: `test/ui2api-provisioning.test.ts`. Do not touch any other file. You may not spawn further subagents.

## Why
A previous fold refactored `scripts/ops/provision-ui2api-user.sh`: the three inline `cat > ... <<EOF` systemd unit heredocs were REMOVED. The units now live ONLY in `scripts/ops/units/{ui2api-xvfb,ui2api-chrome,ui2api-api}.service` and are installed only by `scripts/ops/install-services.sh`. `test/ui2api-provisioning.test.ts` still asserts against the OLD inline shape and now FAILS 3 of its 8 tests. Your job is to retarget those assertions at the real, current source of truth, WITHOUT making them vacuous.

## Your bounds
- WRITE ONLY `test/ui2api-provisioning.test.ts`.
- READ anything.
- Never edit `scripts/**`, `src/**`, `docs/**`, `AGENTS.md`, or any other test file. If something outside your file is wrong, report it, do not fix it.
- No git add / commit / checkout.

## Facts you must verify yourself before writing (do not trust this list blindly — read the files)
- `scripts/ops/units/ui2api-chrome.service` — has `User=ui2api` (NOT `User=$CHROME_USER`), `Environment=DISPLAY=:99`, `Environment=UI2API_DAEMON_PORT=9222`, `ExecStart=... --remote-debugging-port=9222 --remote-debugging-address=127.0.0.1 --user-data-dir=/home/ui2api/.config/ui2api-chrome about:blank`, `Restart=on-failure`, `RestartSec=3`.
- `scripts/ops/units/ui2api-api.service` — `User=ui2api`, `Environment=UI2API_ATTACH_PORT=9222`, `Environment=UI2API_DAEMON_PORT=9222`, `After=ui2api-chrome.service`, `Wants=network-online.target ui2api-xvfb.service` (note: it does NOT contain a bare `Wants=ui2api-chrome.service` line — the After= is what orders it, and Chrome is deliberately WANTED-not-required so promptd still comes up honestly), `ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js promptd` (the DEPLOYED tree, not `cli.ts`).
- `scripts/ops/install-services.sh:29` has `systemctl daemon-reload`; `:30` has `systemctl enable ...`.
- READ `test/prod-bootstrap-single-source.test.ts` (it is green, 7/7) and COPY its idiom: it exports `ROOT = join(fileURLToPath(import.meta.url), "..", "..")`, `UNIT_DIR_REL`, `INSTALLER_REL`, and a `readUnit`-style reader that THROWS when the file is missing. That is the repo's correct newer pattern.

## Required changes

1. **Anti-vacuity is the headline requirement.** The current bug is `s.slice(s.indexOf("ui2api-chrome.service\" <<EOF"))` — `indexOf` returns -1, so `slice(-1)` returns the WHOLE FILE and every downstream assertion is silently vacuous. Add a helper that reads a file and THROWS a named error if it does not exist, and an anchor helper that asserts the anchor index is `> 0` BEFORE any slice. Every retargeted assertion must go through them. A future refactor that removes a unit file or renames an anchor must produce a LOUD failure, never a green.

2. Replace the `<<EOF`-sliced unit assertions in these tests so they read the real unit files:
   - `"it registers BOTH long-lived services with systemd"` (currently asserts `/systemctl daemon-reload/` and `/systemctl enable/` against the provision script, and `User=$CHROME_USER`): the daemon-reload/enable assertions now belong to `scripts/ops/install-services.sh` — retarget them there. The unit assertions belong on the two real unit files. Note the units are now deliberately NOT parameterized by `$CHROME_USER` (they hardcode `User=ui2api`); assert what the units really say and say so in the message, do not assert the old `$CHROME_USER` interpolation.
   - `"the chrome unit exposes CDP for attaching and never self-resurrects"`: assert against `scripts/ops/units/ui2api-chrome.service` — the loopback debug address, the real `--user-data-dir` path, and the `Restart=on-failure`-and-not-`always` invariant (the `chrome stop` reasoning). Assert the actual hardcoded port form the file really uses, not the old `$DAEMON_PORT` interpolation.
   - `"the API unit serves the endpoints other programs call"`: assert against `scripts/ops/units/ui2api-api.service` — the daemon ExecStart, the `UI2API_ATTACH_PORT` value, ordering after Chrome, and the no-`0.0.0.0` invariant. The ExecStart is now the compiled `/opt/ui2api/dist/cli.js`, NOT `cli.ts promptd` — assert the deployed tree, that is the point of the refactor.
   - Also add a test that the provision script DELEGATES (it references `scripts/ops/units` / `install-services.sh` and contains no inline unit heredoc) — this is the invariant the refactor established and nothing in this file should regress it. You may reuse a small local predicate, but do NOT import from `test/prod-bootstrap-single-source.test.ts` (keep this file self-contained and independently readable).

3. Preserve the tests that are still correct and passing (`bash -n`, idempotent user creation, profile seeding, the safety guards and their before-any-write ordering, the documentation test). Do not weaken or delete them to get green.

## Conventions
- Keep the file's existing voice: a comment block explaining WHY a pin exists, in prose, at the point of the pin. This repo treats "a gate that lies" as the worst outcome.
- node:test, `import { test as t, describe as d } from "node:test"`, `import assert from "node:assert/strict"`. TypeScript. 2-space indent, double quotes, semicolons — match the file.
- Add a short header comment on this file stating that the unit assertions were retargeted to `scripts/ops/units/` after the single-source refactor, and why the old `<<EOF` slice was vacuous.

## Verification you MUST run (each with a real timeout, from the repo root)
1. `timeout -k 5 300 npx tsx --test test/ui2api-provisioning.test.ts` — must report 0 failures. Paste the `# tests` / `# pass` / `# fail` lines.
2. `timeout -k 5 180 npx tsc --noEmit` — report result.
3. **Anti-vacuity proof (mandatory, this is a deliverable, not a nicety):** temporarily prove the new guards actually fire. Do this WITHOUT leaving the repo modified: copy the test file to a scratch location OUTSIDE the repo (e.g. /tmp), or temporarily create a fake/mutated copy of the target under a temp dir and point the helper at it, then show the failure. The cleanest proof: write a tiny throwaway script in /tmp that imports NOTHING from the repo, replicates your new `readUnitMustExist` + anchor-assert helper verbatim, and runs it against (a) a path that does not exist and (b) text where the anchor is absent — showing each throws with its named message. Report the exact output. Do NOT leave any scratch file inside the repo, and do not modify a real unit file to test this.

## Report back
- Exact commands run + their `# tests`/`# pass`/`# fail` output, and tsc result.
- One line per test you changed: what it now reads and what it now asserts.
- The anti-vacuity proof output, verbatim.
- Anything you found wrong OUTSIDE your file (with file:line) that you did not fix.
- Anything you could not verify. Do not claim anything you did not run.
