You are child level **L2**. You own ONE artifact: a self-contradictory message in `/home/me/Documents/projects/ui2api/scripts/ops/provision-ui2api-user.sh`. Fix it, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`scripts/ops/provision-ui2api-user.sh`), start time, and that first action's timestamp.

## Context
This script provisions a dedicated Linux user for ui2api and registers three systemd units. A verification pass just established a hard fact about it, now recorded in `AGENTS.md` and `skills/ui2api-operate/SKILL.md`:

**`UI2API_XVFB_DISPLAY` is INERT.** The script reads it at ~line 35 into a shell local (`XVFB_DISPLAY="${UI2API_XVFB_DISPLAY:-99}"`), and its ONLY other use is interpolated into a *printed message*. It never parameterizes anything installed: the script explicitly does not write a unit file, delegating to `scripts/ops/install-services.sh`, which copies units **verbatim** (`install -m 0644`); there is no `sed`/`envsubst`/template substitution anywhere; and the shipped units hardcode `ExecStart=/usr/bin/Xvfb :99` and three `Environment=DISPLAY=:99`.

## THE DEFECT — the script reports a knob it knows is inert
Around **line 143**, inside a `say` call (printed only when `CHROME_USER != ui2api`), the message both **asserts the units hardcode the display** and **interpolates the knob's value into that same sentence** — something like `... they hardcode User=ui2api, CDP :$DAEMON_PORT, promptd :$API_PORT, DISPLAY=:$XVFB_DISPLAY.`

So an operator who sets `UI2API_XVFB_DISPLAY=100` is told, in one breath, that the units hardcode the display and that the display is `:100`. Both cannot be true. **The script is reporting the knob's value as if it were installed state, in a sentence that says the value is not installed state.** That is the exact class of lie this repo treats as a defect class (fabricated readiness, invented verdicts) — here in a provisioning message an operator reads once and trusts.

## What to do
Make the message **true**, not merely shorter. Read the surrounding `say` calls first to match the house voice (terse, factual, no marketing). The message should:
- state what is actually installed — the units hardcode the values — and
- either drop the knob interpolation entirely, or keep it only if it is unambiguously labelled as the operator's *requested* value that is **not** applied (and if you keep it, say so in the same sentence).

**Prefer the simpler truthful option.** A provisioning message that lists the real installed values is worth more than one that echoes back what the operator typed.

Also check whether the SAME message (or any other in this script) interpolates any other inert knob into a claim about installed state — `CDP_PORT` / `API_PORT` are worth checking specifically: if those are also only read into shell locals and never parameterized into the units, the same lie is being told about them, and AGENTS.md records them the same way. **Report what you find for each; fix only what you can prove inert.** If a knob genuinely IS applied to the installed units, say so and leave it alone.

## Rules
- **The `say`/message strings and comments ONLY.** This script provisions a real systemd surface on a live box. Do NOT change: the `set -e`/`set -u` options, any `install`/`useradd`/`systemctl` invocation, any variable assignment that feeds real behaviour, any default, any path, or any control flow. A provisioning script is the worst place to introduce a subtle change. Verify with `git diff -U0` that EVERY changed line is inside a quoted message string or a comment.
- Do NOT edit `scripts/ops/units/*.service`, `scripts/ops/install-services.sh`, `AGENTS.md`, `docs/**`, `skills/**`, `test/**`, `src/**`, `package.json`, or `.brain/**` (except your registry line).
- Do NOT `git add`, commit, or push.
- If the real fix is to **parameterize the units** so the knob works, that is a design decision OUT OF SCOPE — report it, do not do it.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 30 git diff -U0 scripts/ops/provision-ui2api-user.sh` — show it; every changed line must be a quoted message string or a comment. If any changed line is executable, revert that hunk.
2. `timeout -k 5 30 bash -n scripts/ops/provision-ui2api-user.sh` — clean.
3. Prove the knobs' real status: `timeout -k 5 30 grep -nE "DAEMON_PORT|API_PORT|XVFB_DISPLAY" scripts/ops/provision-ui2api-user.sh` and `timeout -k 5 30 grep -rnE "CDP|9222|PROMPTD|DISPLAY" scripts/ops/units/` — show which values are hardcoded in the units versus interpolated only into messages.
4. **Render the message without running the installer.** Extract the `say` block and show it with the variables expanded for a default run AND for `UI2API_XVFB_DISPLAY=100`, proving the output is now truthful in both cases and no longer self-contradictory. Do NOT run `provision-ui2api-user.sh` itself — it mutates this machine's users and systemd units, which is out of scope and not yours to do.
5. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — report the real count.
6. `timeout -k 5 180 npx tsx --test test/prod-supervision-truth.test.ts` and `test/chrome-daemon-reuse.test.ts` — these already know the units are static; they must still pass.

## Return
Terse: the exact before/after of the message, the per-knob inert-or-real table with `file:line` proof, the rendered output for both cases, confirmation that every changed line is a string or comment, and each verification output.
