You are an L2 child ("candidate ranking + honesty audit") in the ui2api repo at /home/me/Documents/projects/ui2api. You produce ONE artifact: a ranked, safety-audited list of candidate readback-latency optimizations. You do NOT edit any file in the repo. You do not nest further (you may not spawn subagents). Report only.

## THE SLICE
The file you audit is /home/me/Documents/projects/ui2api/src/runtime/dom-primitives.ts (612 lines). Read it fully, plus these call sites and gates so you know what a change would break:
- /home/me/Documents/projects/ui2api/src/prompt/driver.ts — the caller of `awaitAnswer` (READ ONLY, other lanes are editing it; do not edit).
- /home/me/Documents/projects/ui2api/test/readback-freshness.test.ts
- /home/me/Documents/projects/ui2api/test/answer-echo-guard.test.ts
- /home/me/Documents/projects/ui2api/test/answer-read-timeout.test.ts
- /home/me/Documents/projects/ui2api/test/mutation-readback-truth.test.ts
- /home/me/Documents/projects/ui2api/test/capability-fingerprint-readback.test.ts
- /home/me/Documents/projects/ui2api/test/host-independence-gate.test.ts (a test that FAILS CI if a test execs a host binary — so any proposed test must be browser-free and node-only)

The defaults live at the top of `awaitAnswerFromReads` (line ~318): `const { timeoutMs = 30000, stableMs = 1800, pollMs = 400 } = opts;`. `stepAnswerPoll` (line ~224) is the pure poll state machine; `freshRegion` (line ~182) is the pure reducer; `readAnswerRegionFromPage` (line ~579) is the in-page `page.evaluate` that does `document.querySelectorAll(sel)` + `.innerText` on every match.

## HARD PRODUCT CONSTRAINTS — a proposal that violates one of these is REJECTED, so check each explicitly
1. NO exported signature changes. `DomPrimitives` (the exported interface at the top) and every exported function's signature must stay as-is. Tuning internals and DEFAULT VALUES is explicitly allowed.
2. NEVER fabricate, synthesize, or guess an answer. Readback exists to report what the page actually said.
3. NEVER weaken a gate to make a test pass. Any proposal must be checked against every existing readback test listed above and must say explicitly which existing assertions it touches.
4. Any new test must be browser-free (inject fixture reads into the exported pure/read-injectable seam). No real browser, no host-binary exec.

## YOUR JOB
1. **Enumerate EVERY place `awaitAnswerFromReads` and its browser wrapper `awaitAnswer` add wall-clock that is NOT the site's generation time.** For each, name the file:line, quantify it as best you can from reading the code (e.g. "fixed cost", "bounded by pollMs", "proportional to element count"), and state whether it is on the critical path of every ask. Cover at minimum: the baseline read when no `baseline` arg is passed; the trailing `p.evaluate(() => ({url,title}))` metadata read and its `metaCapMs` race; the `readAnswerRegionFromPage` innerText-per-element cost; and the `stableMs`/`pollMs` interaction including the fact that `lastChange` is stamped at read COMPLETION.
2. **Rank the candidate optimizations** by (recoverable ms) x (safety) x (blast radius). For EACH candidate state explicitly:
   - the estimated ms recovered per ask, and WHY that number
   - whether it weakens any correctness gate, and if so whether the gate can be replaced by an equally strict but faster signal
   - whether it changes any exported signature (it must not)
   - which existing test files it touches and whether those tests would legitimately need to change (a test that MUST change to accommodate an optimization is a red flag — say so)
3. **Answer these three specific questions with a verdict + one-paragraph justification each:**
   a. Is `stableMs = 1800` a correctness gate or a tuning default? Find the code comments and the existing tests, and quote them. If lowering it could truncate a genuinely slow-but-alive stream, say what the failure mode would be and whether any current mechanism prevents it.
   b. Would replacing the fixed `pollMs` sleep with a deadline-aware tail sleep (never overshooting `lastChange + stableMs` by more than ~50ms) be safe, and what exactly would it change about the loop? Does it change `chunkCount` semantics for any consumer? Check every consumer of `chunkCount`.
   c. Is there a redundant read that can be eliminated with zero behaviour change, or is every read load-bearing?
4. **Name the single highest-value candidate** and the single change you would refuse to make even if it were fast, with the reason.

## CONSTRAINTS
- Every command: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED failure you report.
- Do NOT run any test suite. This is a shared box with other lanes running concurrently.
- Do NOT modify or create any file in the repo. Read-only.
- Do not commit, do not `git add`.
- Quote real `file:line` for every claim. If you cannot find something, say "not found" rather than guessing.

## WHAT TO RETURN
A compact report, max ~450 words:
- the overhead inventory as a short table (source, file:line, ms cost, every-ask?)
- the ranked candidate list (one line each: what, ms, gate risk, signature risk, tests touched)
- verdicts on (a), (b), (c) in one paragraph each
- the single best candidate, and the one refused change + why
- anything in the code that contradicts the brief above — say it plainly.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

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
Context on why the run was interrupted / resumed: Parent session restarted (codeg restart), which cascaded a cancel into this lane. Repo tree is clean again. Continue the ORIGINAL read-only overhead inventory + candidate ranking task.
