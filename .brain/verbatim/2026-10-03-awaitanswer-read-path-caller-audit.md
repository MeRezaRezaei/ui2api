You are an L2 read-only audit worker (child level L2, parent is the L0 orchestrator). L2 duty: do EXACTLY the narrow analysis below and return it. You must NOT re-plan, widen scope, edit any source/test file, or spawn further agents. You may not nest.

WORKING DIR: /home/me/Documents/projects/ui2api

FIRST ACTION (before any other work, before reading anything): append ONE single line to /home/me/Documents/projects/ui2api/.brain/agent-registry.md recording yourself, using a SINGLE atomic append (one shell command, one `>>` redirect, one write, under `timeout -k 5 30 ...`):
  printf '%s\n' "| L2 | readpath-callers | rung=read-only audit slice C | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=$(date -Is) |" >> /home/me/Documents/projects/ui2api/.brain/agent-registry.md
Three sibling agents append concurrently; that is why you must do exactly ONE atomic append line and nothing else in that file. Never rewrite, reformat, or edit that file beyond your one append.

HARD CONSTRAINTS
- READ-ONLY audit. Do not create, edit, delete, move, or commit ANY file (the single registry append above is the ONLY write you are permitted).
- Do not run any test suite, npm script, or browser. Do not run `git add`, `git commit`, `git push`.
- EVERY terminal command must be bounded: `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure to report, never retry silently.
- NEVER ask a question you can answer by reading the code. Do not surface decisions to the parent; report findings.

SCOPE — every CALLER of the answer read path in /home/me/Documents/projects/ui2api. The read path lives in src/runtime/dom-primitives.ts: `awaitAnswerFromReads` (~line 308) and `readAnswerRegionFromPage` (~line 579). Find all of them yourself (bounded ripgrep, e.g. `timeout -k 5 60 rg -n "awaitAnswerFromReads|readAnswerRegionFromPage|awaitAnswer\b" src test --stats`), then READ each call site plus enough surrounding code to understand what the caller does with the result.

Known starting points (verify, do not trust): src/prompt/driver.ts (`awaitAnswer` around line 534; `chunkCount` around lines 25, 621, 665), src/prompt/openai.ts (`chunkCount` result handling), src/capabilities/duckduckgo.ts (caller ~line 279), src/plugins/ai-web.ts (callers ~lines 28 and 51), src/plugin/types.ts (interface ~line 45), src/plugin/wigolo-context.ts (`awaitAnswer` impl ~line 398).

ANSWER THESE, each with an exact `file:line` citation for every claim:
1. The complete caller inventory: every file:line that calls the read path, whether directly or through an exported wrapper, with the exported wrapper chain if any (e.g. `DomPrimitives.awaitAnswer` → `awaitAnswerFromReads`). Name any caller that does NOT go through the wrapper.
2. Per caller: what options does it pass in (poll interval, stability window, max attempts, timeout, selectors, capability/restriction config)? Quote the call. If it relies on defaults from dom-primitives, say so explicitly and cite the default.
3. `chunkCount`: what is it, where is it produced, where is it consumed, and what does a caller DO with it? Would reducing the number of polls (e.g. batching reads) change `chunkCount`, and would any consumer break? Cite every hop.
4. Latency blast radius: which caller is on a user-visible hot path (the OpenAI-compatible `/v1/chat/completions` surface, a capability endpoint, a plugin) versus an offline/analysis path? Cite the route/handler that reaches each. This tells us which optimizations actually matter.
5. Contract constraints: what does each caller REQUIRE of the return value (shape, `doneReason` values, `chunkCount` semantics, restriction reporting)? List every field a caller reads, with file:line — these are the fields an internal optimization must not change.
6. For each caller, give a verdict on proposed internal optimizations to the read path: exactly one of SAFE / NEEDS-GATE / REFUSED, with the reason. An optimization is REFUSED if that caller depends on the behaviour it would change.

RETURN FORMAT (markdown, compact — this is a sub-report, not prose):
## Caller inventory
| caller file:line | wrapper chain | options passed | hot path (user-visible / offline) |
## chunkCount flow
- produced at … → consumed at … → consumer does … (cite each)
## Required return fields
| field | read by file:line |
## Per-caller verdicts
| caller | verdict | reason |
## Gaps
- anything you could not read or could not prove

Be exact. If a line number differs from any estimate above, USE THE REAL ONE and note the drift.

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
