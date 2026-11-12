You are child level **L2**. You own ONE artifact: one row of the environment-knob table in `/home/me/Documents/projects/ui2api/AGENTS.md`. Fix it, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`AGENTS.md`), start time, and that first action's timestamp.

## Context
`AGENTS.md` is this repo's main agent guide. It carries a large, carefully-maintained table of every `UI2API_*` knob: purpose, default, and a `read at` citation. The table's own preamble states the discipline: the FILE is pinned hard, line-exactness is re-measured as a disclosed count, and a pin that fires on unrelated edits teaches maintainers to skip the file. The table is machine-checked by `test/ci-contract-knob-cites.test.ts` — **read that test before editing**, because your edit must not break it, and it may already encode part of what you need to change.

## THE DEFECT (HIGH — a lying knob in the main agent guide)
The row for `UI2API_XVFB_DISPLAY` claims its purpose is *"the virtual-display number provisioning starts `Xvfb` on, and the `DISPLAY` both generated systemd units run under."*

**That is false — the knob is inert.** Proven by an independent check:
- `scripts/ops/provision-ui2api-user.sh` reads it into a shell variable; its only other reference is inside a **printed message string**, not a substitution.
- The units are installed **verbatim** (`install -m 0644` in `scripts/ops/install-services.sh`); there is **no** `sed`/`envsubst`/template substitution anywhere.
- The shipped units **hardcode** the display: `scripts/ops/units/ui2api-xvfb.service` has `ExecStart=/usr/bin/Xvfb :99 …`, and `Environment=DISPLAY=:99` appears in the xvfb, chrome and api units. The live copies on this box match.
- The provisioning script itself says it "does not write a unit file, ever" and delegates to the installer.

**A SECOND DEFECT IN THE SAME ROW:** the `read at` cite says `scripts/ops/provision-ui2api-user.sh:27`; the real read is around line 35. Verify the true line yourself and correct it.

**The damage this does:** `AGENTS.md` is the file every agent in this repo reads first. An agent that sets this variable, expecting the display to move, watches nothing change and draws a wrong conclusion about their own setup. Worse, the knob is described as the supported way to do something it cannot do.

## What to write
Correct the row so an agent is not misled. State the truth plainly: the display is **hardcoded** in the shipped unit files, the installer copies them verbatim, and `UI2API_XVFB_DISPLAY` does **not** parameterize anything that gets installed. Then say what an operator must actually do to use a different display (edit the unit files and re-run `scripts/ops/install-services.sh` — verify that path yourself). Keep the `Default` cell honest: if it says `99`, say that `:99` is what the units hardcode, not what the knob defaults to.

Match the table's existing prose style — these cells are dense, explanatory sentences, often with an em-dash and a bolded consequence. Read several neighbouring rows before writing so yours does not sound like a foreign row.

**If `test/ci-contract-knob-cites.test.ts` has a hardcoded expectation about this row or its citation**, fix the expectation in the test ONLY if the test is asserting the now-disproven claim — and say clearly in your report that you touched the test and why. Narrowing a pin is the house precedent; deleting one is not.

## Rules
- Fix ONLY `AGENTS.md` (plus `test/ci-contract-knob-cites.test.ts` only if, and only if, strictly necessary as described above). Do NOT edit `src/**`, `scripts/**`, `skills/**`, `docs/**`, `.brain/**` (except your registry line), `package.json`, or any other test.
- Do NOT "fix" the provisioning script or the unit files — parameterizing them is a separate decision and outside your scope. REPORT that as the underlying finding.
- Keep the table's Markdown structure intact — it is parsed by the gate.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. Show the proof the knob is inert: `timeout -k 5 30 grep -n "XVFB_DISPLAY" scripts/ops/provision-ui2api-user.sh` and `timeout -k 5 30 grep -rn "DISPLAY=:99" scripts/ops/units/`.
2. Show there is no substitution mechanism: `timeout -k 5 30 grep -nE "sed |envsubst" scripts/ops/install-services.sh scripts/ops/provision-ui2api-user.sh`.
3. `timeout -k 5 180 npx tsx --test test/ci-contract-knob-cites.test.ts` — must pass; report the real count.
4. `timeout -k 5 180 npx tsx --test test/doc-numbers-truth.test.ts` — must pass.
5. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 60 npm run check:verbatim:goals 2>&1 | tail -1` — OK.
7. Confirm the row still parses as a table row with the expected cell count: `timeout -k 5 30 grep -n "UI2API_XVFB_DISPLAY" AGENTS.md` and eyeball the pipe count against a neighbouring row.

## Return
Terse: proof the knob is inert; the exact before/after of the row (and of the cite); whether you touched the test and why; every verification output; and the underlying code finding you did NOT fix.
