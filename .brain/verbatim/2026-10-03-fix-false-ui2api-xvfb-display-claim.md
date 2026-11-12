You are child level **L2**. You own ONE artifact: one false factual claim in `/home/me/Documents/projects/ui2api/skills/ui2api-operate/SKILL.md`. Fix it, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/ui2api-operate/SKILL.md`), start time, and that first action's timestamp.

## Context
`skills/ui2api-operate/SKILL.md` is the RUN-AND-INTEGRATE skill of a tracked family that teaches an AI agent to USE ui2api. Its headline is the measured posture rule: **headless is what gets us blocked** — `--headless=new` returns `ok:false` (abuse challenge / `ERR_CHALLENGE`), while a HEADED Chrome on a virtual display returns a real DOM-read answer; and `UI2API_HEADED=1` *without* a display is `headless-degraded`, so **Xvfb is what makes it true**. Read the file before editing.

It is deliberately count-free, cites every claim as `path/file.ts`, and carries the exact contract line `Derive live state; never trust a count in this file.` A machine gate (`test/skills-truth.test.ts`) enforces that shape.

## THE DEFECT (MED) — a false knob claim, around line 85
The skill states that `UI2API_XVFB_DISPLAY` **sets the display number**.

**It cannot.** The verifier's evidence: the value is read at `scripts/ops/provision-ui2api-user.sh` into a shell variable, and that variable is then used **only inside a `say`/message string** — never substituted into the unit files. The units are copied verbatim (`install -m 0644`) and hardcode `Environment=DISPLAY=:99` and an `ExecStart` pointing at `Xvfb :99`. The script's own comment admits the units are NOT parameterized by it. Setting the knob changes nothing that gets installed.

This is a *lying knob* in a skill whose whole job is operational truth — and an agent that trusted it would set the variable and still get display `:99`, then draw a wrong conclusion.

**Required fix:** state the truth. Options you must choose between on evidence, not by preference: either (a) the knob is effectively inert for the installed units — say so plainly and name what actually determines the display; or (b) it is used somewhere real you have not found — in which case cite the exact `file:line` that consumes it. Verify against `scripts/ops/provision-ui2api-user.sh` and `scripts/ops/install-services.sh` yourself before deciding. If the knob is inert but the SKILL still wants to tell an operator "to use a different display, do X", state X accurately.

Also check whether the sibling `skills/ui2api/SKILL.md` repeats this claim (it may) — if it does, REPORT it; a sibling agent owns that file, do NOT edit it.

## Rules
- Fix ONLY `skills/ui2api-operate/SKILL.md`. Do NOT edit `skills/ui2api/SKILL.md`, `skills/ui2api-chat/SKILL.md`, `skills/ui2api-capabilities/SKILL.md`, `skills/README.md`, `test/`, `docs/`, `scripts/ops/`, `package.json`. (Sibling agents own those.)
- Do NOT `git add`, commit, or push.
- **Do not "fix" the underlying provisioning script.** Your scope is the CLAIM in the skill, not the shell script. If the real defect is that the knob is documented as functional while being inert, that is a finding to REPORT — the code change belongs to a separate decision.
- The gate's rules still bind you: frontmatter stays EXACTLY `name: ui2api-operate` + `description`; no bare counts; the contract line stays verbatim; every code claim cites `path/file.ts`; any route token you write must be a route the daemon really registers; any `UI2API_*` name must exist as a literal in `src/**` or `scripts/**`.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 30 grep -n "XVFB_DISPLAY\|DISPLAY=:99\|ExecStart=/usr/bin/Xvfb\|install -m 0644" scripts/ops/provision-ui2api-user.sh scripts/ops/install-services.sh` — show the truth.
2. Prove whether ANY `sed`/`envsubst`/template substitution touches the unit files: `timeout -k 5 30 grep -nE "sed |envsubst|<<" scripts/ops/install-services.sh scripts/ops/provision-ui2api-user.sh`.
3. `timeout -k 5 30 grep -n "DISPLAY=:99\|Environment=DISPLAY" /etc/systemd/system/ui2api-chrome.service /etc/systemd/system/ui2api-api.service 2>/dev/null || echo "(units not present on this box — say so)"`.
4. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — 13/13.
5. `timeout -k 5 30 grep -c "Derive live state; never trust a count in this file." skills/ui2api-operate/SKILL.md` — 1.
6. Frontmatter check — exactly `['name','description']`.
7. No bare counts: `timeout -k 5 30 grep -nE '[0-9]+ (packages|sites|capabilit|services)' skills/ui2api-operate/SKILL.md` — nothing.
8. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1`.

## Return
Terse: whether the knob is inert or functional (with the `file:line` proof), the exact before/after lines, whether the sibling repeats the claim, and each verification output.
