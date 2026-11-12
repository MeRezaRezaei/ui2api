You are an L1 goal-agent in /home/me/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch any other file, may NOT re-plan, may NOT widen scope.

## SITUATION: YOU ARE RESUMING A CANCELED SIBLING'S WORK. READ THIS CAREFULLY.
A previous agent was working on this exact task and was CANCELED mid-flight (`canceled: parent canceled` — an operator-level stop, NOT a fault of that agent). Its residue is ON DISK and is GOOD. **Do not start over. Do not trust it blindly. Verify, then finish.**

**What the canceled agent already COMPLETED and PROVEN (verified by the orchestrator just now):**
- `test/skills-refusal-truth.test.ts` is modified (+229 lines). The GATE half is DONE.
- Two new non-vacuity tests PASS:
  - `every derived seam carries at least one command/flag/env trigger` ✔
  - `every derived anchor is distinctive enough to be a token (>= 8 chars, no interpolation)` ✔
- Current measured state: `tests 6 / pass 5 / fail 1`. `npx tsc -p tsconfig.test.json --noEmit` and `npx tsc --noEmit` are both CLEAN.

**THE PROBLEM THIS SOLVED (context so you do not undo it):** the gate used to DROP `numericFlagRefusal`'s `malformed value for …` seam, because the guard names a derived flag set (`NUMERIC_FLAGS.has(t.flag)`) rather than a literal flag, so no trigger was derivable. The residue now derives that seam from `src/cli.ts:503`, `fn numericFlagRefusal`. **The seam is no longer dropped — it is gated.** That is the whole point, and it is why the run is RED on the skills rather than green.

**EXACTLY WHAT IS LEFT — the second half, which was never done:**
```
✖ a skill that NAMES a refusal-emitting command/flag/env CARRIES that refusal's literal
  SKILLS MISSING A REFUSAL LITERAL:
    skills/ui2api-operate/SKILL.md
      names: --port
      missing literal: "malformed value for"   (derived from src/cli.ts:503, fn numericFlagRefusal)
```

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Before reading anything else, append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` with: agent id, LEVEL (L1), rung (EXECUTE), parent (L0), artifact (`skills/ui2api-operate/SKILL.md`), start time, and the timestamp of that first action. Note in the line that you are RESUMING a canceled sibling.

## GLOBAL CONSTRAINTS
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry.
- Never fabricate a round trip. An unearned green is a FAILURE.
- **Do NOT modify `test/skills-refusal-truth.test.ts`** — the gate half is done and correct. Touching it to make the suite green would defeat the entire task. If you believe the gate itself is wrong, REPORT that instead of editing it.
- **Do NOT widen the refusal marker or the `*Refusal`/`*ModeArg` allowlist.** They were calibrated down to 11 seams; widening them is how the marker once swept 61. The residue reached 12 = 11 + the one newly-gated numeric seam, which is CORRECT. If your edit pushes it past 12, you widened something you must not have.
- Never touch `/opt/ui2api`, any systemd unit, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault). Production stays at `999632eb`.
- Leave the machine as you found it. Scratch only under `/tmp/codeg-acp/`.
- GIT DISCIPLINE: siblings share ONE worktree. `git add` EXACT paths only, NEVER `git add -A`/`.`. Your ONLY file is `skills/ui2api-operate/SKILL.md`. **DO NOT commit** — the orchestrator commits and pushes at fan-in.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR STEPS
1. **Verify the residue before you rely on it.** Re-run `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts` and confirm it is still `pass 5 / fail 1` with the SAME single failure naming `skills/ui2api-operate/SKILL.md`, `--port`, and `"malformed value for"`. If the state differs, REPORT it — do not guess.
2. **Confirm the trigger is genuine.** Read the relevant part of `skills/ui2api-operate/SKILL.md` and confirm it really does name `--port`. A skill that does not actually mention the flag would mean the gate's association is over-eager, and that is a finding to report, not to paper over by editing prose.
3. **Add the anchor.** In `skills/ui2api-operate/SKILL.md`, add the literal `malformed value for` in the place that FITS THE SURROUNDING PROSE — it must be a verbatim quote of the refusal the tool actually prints, next to the `--port` discussion, in the skill's own existing voice and format. Read neighbouring skills/paragraphs for the established shape rather than inventing a new one. Do not pad it with filler.
4. **Re-run the gates.**
   `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts test/skills-truth.test.ts` → BOTH GREEN.
5. **Prove the seam count did not move.** Report the seam count before/after your edit. It must still be 12 (11 original + 1 newly gated). Prove it from the gate's own output, not from memory.
6. **Refresh the INSTALLED skill copies.** Tracked `skills/` is the source of truth; `.agents/`, `~/.config/opencode/skills`, and `~/.claude/skills` are installed copies and are STALE because tracked skills changed. Run `bash scripts/install-skills.sh --project`, then verify with `cmp` that installed copies match tracked ones. Report the literal cmp result.
7. **Final gates:** `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → both clean.

## REPORT BACK (this exact shape)
1. **Residue verification** — the measured pass/fail and failure text at Step 1, and whether it matched what I told you.
2. **What changed** — file:line and the literal sentence you added.
3. **The gate result at Step 4** — literal pass counts for BOTH files.
4. **Seam count before/after** — and the evidence it stayed 12.
5. **Installer + cmp result at Step 6** — literal.
6. **Decisions you made**, with the why.
Be honest. If a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.
