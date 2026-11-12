You are an **L1 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: take the one measured, safe performance win.** This is the ONLY speedup a prior wave found safe, and it was left on the table deliberately.

## ⛔ DO NOT SPAWN SUB-AGENTS. Nesting is measured broken here (4 children spawned, all 4 died at exactly 60s with no `TurnComplete`; another stalled 15 min with zero files; a third killed by `child_rejected`). **Do the whole job yourself, sequentially.** Every command bounded.

## THE WIN — measured by a prior lane, do not re-derive
In `src/prompt/driver.ts`, around line 543-548:

```
await this.page!.waitForTimeout(wall.waitMs ?? 1800);   // <-- BEFORE wallVisible is consulted
...
if (wallVisible) {
  await this.page!.waitForTimeout(wall.settleMs ?? 900);
  ... re-send path ...
}
```

**The measured defect: the consent-wall wait sits BEFORE `wallVisible` is read, so duckduckgo pays ~1800ms on EVERY request, not only the first send.** Only `settleMs` and the re-send are first-send-conditional. Measured end-to-end duckduckgo round trip: **9201ms**, of which this is **1850–2000ms (20–30%)**.

## WHY THIS ONE IS SAFE WHEN THE BIG ONE WAS NOT — the distinction IS the job
A prior lane tested making the *pre-compose* wait adaptive and **rejected it**: with a site whose send-gate arms at 6000ms, a DOM-presence readiness probe fires at 0ms and **the send is silently discarded**. Every signal the driver can read (firstVisible on the composer, isVisible on send) is true at t=0. The clock is the only instrument that observes that gate, so `preComposeDelayMs` must stay a blind wait. **DO NOT TOUCH `preComposeDelayMs`.**

**The consent wall is the opposite case and that asymmetry is the whole reason it is safe:** polling for the wall can only **ACKNOWLEDGE-THEN-RE-SEND** — it can never send *earlier* than the code already does. Making it adaptive removes dead time and cannot introduce an early send. **If your implementation can ever cause a send to happen sooner than it does today, it is wrong — stop and report that instead of shipping it.**

## THE FIX SHAPE
Poll for the consent wall at a short interval up to the existing `wall.waitMs ?? 1800` ceiling, and proceed the moment it is actually visible. **The ceiling must not grow** — a site that never shows a wall must cost the same as today.

## FILES YOU OWN
`src/prompt/driver.ts` and ONE new test file. Other lanes are concurrently editing `src/prompt/error-redaction.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/pool.ts` — **stay out of those.**

## HARD CONSTRAINTS — this product must never lie
1. **NEVER fabricate, synthesize, or shortcut an answer.** The project's absolute property is no fabricated traffic: we drive the site's own JS and read the answer back. Nothing here may skip composing or skip pressing Enter.
2. **No exported signature changes.**
3. **Never weaken a gate to make a test pass.**
4. Every command `timeout -k 5 300 <cmd>`. Run ONLY your own test file. **Never `npm run test:unit`** — CI's lane.
5. Never commit, never `git add -A`. Report the file list.
6. No test may read the real machine.

## WHAT "DONE" MEANS
1. A wall that appears at t≈200ms costs ~200ms instead of 1800ms, on a fixture.
2. **A wall that never appears still costs the same 1800ms ceiling** — no regression for the common case.
3. **A gate that goes red when the adaptive polling is reverted to the blind wait**, and separately red if the ceiling is raised.
4. `npx tsc --noEmit` and `npm run typecheck` clean.

**A DECLINE IS AN ACCEPTED RESULT.** If the wall's appearance is not actually observable earlier than the blind wait — for example if the only reliable signal is one that only exists after the full delay — then there is no win here and saying so with the measurement is the right outcome. **Do not manufacture a speedup.**

## REPORT BACK (~250 words, a summary not a transcript)
- before/after ms on a fixture, for wall-appears and wall-never-appears
- explicit confirmation that a send can never happen EARLIER than today, and how you know
- gate mutation numbers
- verdict: SHIPPED or DECLINED, first line
- anything contradicting the facts above — say it plainly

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

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
