You are an L2 agent. Repo: /home/me/Documents/projects/ui2api. You own EXACTLY ONE file: `test/chrome-daemon-reuse.test.ts`. Do not touch any other file. You may not spawn further subagents.

## Why
A previous fold refactored `scripts/ops/provision-ui2api-user.sh`: its inline `cat > ... <<EOF` systemd unit heredocs were REMOVED. The units now live ONLY in `scripts/ops/units/*.service` and are installed only by `scripts/ops/install-services.sh`. `test/chrome-daemon-reuse.test.ts` asserts against the old inline unit text and now FAILS 1 of its 9 tests — specifically line 87: `assert.match(prov, /Environment=DISPLAY=:\$XVFB_DISPLAY/)` read against the provision script. That line now lives at `scripts/ops/units/ui2api-chrome.service:14` as `Environment=DISPLAY=:99` (the units are no longer shell-parameterized by `$XVFB_DISPLAY`).

## Your bounds
- WRITE ONLY `test/chrome-daemon-reuse.test.ts`.
- READ anything.
- Never edit `scripts/**`, `src/**`, `docs/**`, `AGENTS.md`, or any other test file. If something outside your file is wrong, report it, do not fix it.
- No git add / commit / checkout.

## Facts to verify yourself first
- `scripts/ops/units/ui2api-chrome.service:14` is `Environment=DISPLAY=:99`.
- `scripts/ops/units/ui2api-xvfb.service` exists and is the virtual-display unit (`ExecStart=/usr/bin/Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp`).
- `scripts/ops/install-services.sh` references the units dir.
- READ `test/prod-bootstrap-single-source.test.ts` (green, 7/7) and COPY its reading idiom: it computes `ROOT = join(fileURLToPath(import.meta.url), "..", "..")` and has a reader that THROWS a named error when the target file is missing, rather than letting a later regex quietly fail. That is the repo's correct newer pattern.

## Required change
Retarget ONLY the failing assertion(s) in the test named `"GOAL 135: the daemon says when it is headless, and how to get a real display"` so it reads the real unit files instead of the provision script:
- the `Environment=DISPLAY=...` assertion belongs on `scripts/ops/units/ui2api-chrome.service`, asserting what it really says (`:99`).
- the `ui2api-xvfb.service` first-class-unit assertion should read `scripts/ops/units/` (the xvfb unit really exists there).
- the "must NOT launch `--headless=new about:blank`" assertion is currently a negative test against the provision script, which is now a trivially-true statement (the script contains no launch line at all). Retarget it against the real chrome unit's `ExecStart=` so it actually tests the thing it claims.
- **Anti-vacuity is a hard requirement.** Every file you read for this test must be read through a helper that THROWS a named error when the file is absent, so a future refactor that removes or moves a unit produces a LOUD failure, not a silent pass. Do not reintroduce a pattern where a missing file yields a vacuous match.

## Constraints
- Preserve every other test in the file that is currently passing, including the ones reading `src/runtime/browser.ts` and `src/runtime/chrome-daemon.ts` — do not weaken or delete them to get green. Note one of them already slices `src` on `indexOf(...)`; you may leave those alone (they are not failing and not in your mandate) but do not copy that idiom into anything new.
- Keep the file's existing voice: a prose comment explaining WHY a pin exists, at the pin. node:test, `import { test as t, describe as d } from "node:test"`, `import assert from "node:assert/strict"`. 2-space indent, double quotes, semicolons — match the file.
- Add a short comment at the retargeted test noting the unit text moved to `scripts/ops/units/` in the single-source refactor.

## Verification you MUST run (each with a real timeout, from the repo root)
1. `timeout -k 5 300 npx tsx --test test/chrome-daemon-reuse.test.ts` — must report 0 failures. Paste the `# tests` / `# pass` / `# fail` lines.
2. `timeout -k 5 180 npx tsc --noEmit` — report result.
3. **Anti-vacuity proof (a deliverable):** prove your new missing-file helper actually throws. Do it with a throwaway script in /tmp (NOT inside the repo) that calls your helper against a nonexistent path and shows the named error. Report the exact output. Do not modify a real unit file to test this, and leave no scratch file in the repo.

## Report back
- Exact commands run + their `# tests`/`# pass`/`# fail` output, and tsc result.
- One line per changed assertion: what it now reads and what it now asserts.
- The anti-vacuity proof output, verbatim.
- Anything you found wrong OUTSIDE your file (with file:line) that you did not fix.
- Anything you could not verify. Do not claim anything you did not run.
