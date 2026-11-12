You are an L1 goal-agent in /home/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch another task's files, may NOT re-plan the task, may NOT widen scope. You MAY spawn your own L2 children for narrow sub-steps.

NOTE ON SCOPE: the plan split this into "fix the gate" then "dispatch a sibling for the skills". I am giving you BOTH halves because `skills/**` collides with nobody else's files in this wave. Do both.

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Before reading the task, before any research, before any thinking out loud: append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the rung (EXECUTE), your parent (L0), your assigned artifact (`test/skills-refusal-truth.test.ts` + `skills/**`), your start time, and the timestamp of that first action. Then work.

## GLOBAL CONSTRAINTS (binding)
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry.
- Never fabricate a round trip. An unearned green is a FAILURE.
- Never touch `/opt/ui2api`, any systemd unit, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault).
- Leave the machine as you found it. Scratch only under `/tmp/codeg-acp/`.
- **Do NOT weaken a gate to make it pass.** Narrow a check; never delete one. Precedent: `test/ci-contract-knob-cites.test.ts` softened a line-exact pin into a file pin plus a disclosed non-regressing drift count.
- GIT DISCIPLINE — CRITICAL: three sibling agents share ONE worktree. `git add` EXACT paths only, NEVER `git add -A`, NEVER `git add .`. Your files are exactly: `test/skills-refusal-truth.test.ts` and the specific `skills/**/*.md` files you edit. DO NOT commit — the orchestrator commits and pushes at fan-in.
- Test files use `node:test`; assertions live inside real top-level `test(...)` calls, NEVER inside a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR TASK: Task 2 of `docs/superpowers/plans/2026-10-04-acp-and-claim-truth.md` — make the numeric refusal's anchor derivable so a gate can pin it

### THE DEFECT (already measured — do not re-litigate)
`test/skills-refusal-truth.test.ts` derives 11 refusal seams from `src/` and **DROPS** `numericFlagRefusal`'s `malformed value for …` message. The recorded reason is structural:
> its message interpolates `${t.flag}` and its guard names no literal flag (`NUMERIC_FLAGS` is a derived set), so no trigger is derivable and the seam is **dropped rather than gated on nothing**.

Consequence: a skill may name `--pool-max` and owe NOTHING about the refusal it will print.

The anchor **IS** derivable — it is the literal run before the first `${`, which is `malformed value for ` — but the gate's association step requires a LITERAL flag in the guard and gives up on a derived set.

**THIS TASK FIXES THE GATE, NOT THE SOURCE.** The source message is correct and its behaviour is already pinned by `test/cli-input-validation.test.ts` (31 tests). Do NOT change `src/cli.ts`'s message.

### STEP 1 — Reproduce the drop, so the fix is aimed
Confirm empirically (a command, not a read) that the seam is dropped: write a throwaway script under `/tmp/codeg-acp/` that shows the gate finds no seam for the `malformed value for ` anchor, and that a skill names a numeric flag without carrying the anchor. Report the literal output.

### STEP 2 — Write the failing assertion in the gate's own style
Add a test to `test/skills-refusal-truth.test.ts` asserting a seam guarded by a DERIVED flag set is **gated, not dropped** — i.e. the derivation finds at least one such seam, and every such seam yields an anchor long enough to be a stable token (>= 8 chars). Read the file FIRST and use its REAL helper names and its existing "anchor is distinctive enough" threshold — do not invent a parallel convention.

### STEP 3 — Run it to verify it FAILS
`timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts`
Expected: FAIL on the new test. Report the literal failure.

### STEP 4 — Extend the association step
Treat a guard of the form `if (!<IDENT>.has(t.flag)) continue;` where `<IDENT>` is a module-level `Set` **derived from the parser** (here `NUMERIC_FLAGS`, built from `parseFlags`) as a VALID TRIGGER SET, exactly as a literal flag list is treated today. Then:
- derive the anchor as the literal run preceding the first `${` in the message (`malformed value for ` for this seam);
- reuse the file's existing anchor-distinctiveness threshold.
**Do NOT** widen the refusal marker or the `*Refusal`/`*ModeArg` allowlist. They are already calibrated down to 11 seams; widening them is how the marker once swept 61. If your change makes the derived seam count jump to something implausible, you widened something you should not have — revert and re-aim.

### STEP 5 — Run the gate — it SHOULD GO RED on the skills, and that IS the point
`timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts`
Expected: your new non-vacuity test PASSES, and the gap test now FAILS naming the skills that owe the `malformed value for ` anchor.
**A GREEN RUN HERE MEANS THE FIX DID NOTHING AND THE SEAM IS STILL DROPPED — that is a FAILURE of this task, not a clean result.** Report which reading you got and why.

### STEP 6 — Make the skills GREEN (the second half)
Use the gate's OWN output to determine which skill files owe the anchor — DERIVE it, do not guess or hand-pick. Add the anchor to exactly those `skills/**/*.md` files, in the style and voice the surrounding skill prose already uses. Then re-run:
`timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts test/skills-truth.test.ts`
Both must be green.

### STEP 7 — Refresh the INSTALLED skill copies
Tracked `skills/` is the source of truth; `.agents/`, `~/.config/opencode/skills`, and `~/.claude/skills` are installed copies that are now STALE because tracked skills changed.
Run `bash scripts/install-skills.sh --project`, then verify with `cmp` that the installed copies match the tracked ones. Report the cmp result.

### STEP 8 — Hygiene check before reporting
No stray listeners, nothing outside `/tmp/codeg-acp/`, `/opt/ui2api` and `data/` untouched.

## REPORT BACK (this exact shape)
1. **What changed** — file:line for the gate edit and for each skill edit, with the literal anchor text added.
2. **Evidence** — literal output from Step 1, the literal FAIL from Step 3, the literal result from Step 5 (including WHICH reading: green-means-still-dropped, or red-on-skills-as-intended), and the literal PASS counts from Step 6 and the cmp result from Step 7.
3. **The seam count before and after** — prove you did not widen the marker/allowlist. If it moved beyond 11 + the newly-gated numeric seam, explain why or revert.
4. **Decisions you made** that the task left open, with the why.
5. **Hygiene**.
Be honest: if a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.

## First: the orchestration protocol

You are a delegated sub-agent working under this repository's orchestration protocol. That protocol — not this prompt, and not your own judgement — decides how work is planned, dispatched, judged and merged.

- `docs/ORCHESTRATION.md` — the protocol itself. Read it before you plan anything.
- `.brain/verbatim/` — the operator's own words, unedited. Read the ones bearing on your task. They outrank any summary of them, including this one.

Five obligations from it that cannot be missed:

**1. Register as your FIRST action — before reading, before planning, before any thinking out loud.** Append ONE row to the tail of `docs/agent-registry.md` in the project root (create it if absent), in exactly this shape:

`| `<agent-label>` | <LEVEL> | <rung> | <parent> | <artifact> | <started> | running |`

That is your first tool call: an agent that reads first can die in the gap between the two and leave nothing behind. codeg also writes an `agent_run` row for you, machinery-side, whatever you do — yours is the human-readable view a fresh parent reads to continue from exactly where you stopped.

**2. Your parent waits exactly 60 seconds for that row.** Inside the minute you are PROVED ALIVE, and your obligation from then on is COLLECTION, never diagnosis — never cancel a registered child for being quiet. Past the minute you are cancelled and re-dispatched, so bank your work as `wip` FIRST. A row proves you acted ONCE, never that you are still alive, so quiet is never on its own grounds to declare you dead.

**3. Reporting "done" leaves you UNEVALUATED, and evaluating you is your PARENT's duty, not yours.** Your parent must, in the same session: verify your claims independently (at minimum `git log` and the output you quoted), run the verification itself BEFORE merging, then decide **MERGE or FIRE MORE WORK** — those are the only two outcomes. Silently dropping your output is the same as
you having died.

**4. Commit early and often, and report the command you ran.** After every real edit; never end uncommitted. "It works" without quoted output is not a result. Before you read a field or write a test, grep for what actually WRITES it: six times in this project a subsystem read state that nothing produced and hand-stamped tests kept the suite green anyway. Never write a test that sets a field production does not set.

**5. Never ask the operator a question you could research and answer.** Decide it yourself and record it in `.brain/decisions/` with the alternatives and the why. Only a genuine high-level fork reaches a human. If you spawn sub-agents, pass your LEVEL down one rung and stop at L2: a nested agent's only parent is its parent, so depth is where observability ends.

## Liveness: register first, then beat

You are a delegated sub-agent. Your parent cannot see your context, your open files, or your reasoning — it sees only whether you produce output. Two obligations follow, and the parent enforces both.

**1. Register as your FIRST action — before reading the task, before planning, before any thinking out loud.** Append ONE line to the tail of `docs/agent-registry.md` in the project root (create it if absent) carrying: your agent label, your LEVEL, the ladder rung you are working on, your parent, the artefact you are assigned, and the current timestamp. This is a crash-resume ledger: if the process dies, a fresh parent reads that tail and continues from exactly where you stopped. A registration line is the only proof you were ever alive.

(`.brain/up/REGISTRY.md` is a POINTER to that file, kept for history. Do not
append there — it says so itself.)

**2. Then beat, every unit of work.** Each time you begin a unit of work, run one cheap shell command (`true`, `git status`, anything) so your parent observes output at least once a minute. A beat costs a second and buys you the right to keep working.

**The one-minute rule.** 60 seconds with no observable output and your parent CANCELS you and re-dispatches you. Not two minutes. Not 'a while'. One minute is the entire budget for answering your first action and for every beat after it. A child that thinks for longer than that is indistinguishable from one that has wedged, and codeg cannot tell them apart.

**What a cancel is NOT.** A cancel is not always your fault. If your parent aborts upstream you are cascaded, and that is a deliberate stop — do not read it as a verdict on your work. And if YOU are parked waiting for a human decision you are exempt from the deadline, because you are waiting on a person and nobody should cancel you for that.

Continue from the exact moment you stopped. You do not need to be told that you were interrupted.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: codeg restarted while this agent was working; continuing the interrupted run
