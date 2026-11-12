You are an L2 child ("measure") in the ui2api repo at /home/me/Documents/projects/ui2api. You report ONE artifact: a measured decomposition of answer-readback latency. You do NOT edit any file inside the repo. Your scratch work goes in /tmp/codeg-acp/2052-1d5445e2/readback-measure/ (create it). Do not nest further (you may not spawn subagents).

## THE FACTS (do not re-derive)
The file you measure is /home/me/Documents/projects/ui2api/src/runtime/dom-primitives.ts. The relevant export is:

  awaitAnswerFromReads(read: () => Promise<AnswerRegionRead>, opts: { timeoutMs?, stableMs?, pollMs? }, baseline?: AnswerRegionRead)

Defaults in its body: `const { timeoutMs = 30000, stableMs = 1800, pollMs = 400 } = opts;`

Its structure: it optionally does ONE baseline read (when no `baseline` arg is passed), then loops `while (!stable && Date.now() - t0 < timeoutMs)`: `const region = await readBounded()`, then `state = stepAnswerPoll(state, region, base, Date.now(), stableMs)`, breaks if `stable`, else `await new Promise(r => setTimeout(r, pollMs))`.

`stepAnswerPoll` is a pure exported function in the same file. It calls `freshRegion(region, baseline)`. The relevant logic: when `fresh !== state.last` it sets `state.lastChange = nowMs`; when `fresh === state.last` and `nowMs - state.lastChange >= stableMs` it sets `doneReason = "stable"`.

`AnswerRegionRead` is `{ text: string; elementTexts: string[]; nonAnswerMatches?: Array<{selector,texts}> }`. `snapshotBaseline(region)` returns `{ elementTexts, maxText }`.

Real production round trips measured elsewhere: duckduckgo 9201 ms, gemini 24204 ms (end-to-end HTTP round trip, which includes site generation time AND our readback). Those are context only.

## YOUR JOB — measure, do not speculate
Build a harness (tsx or plain node, importing from the repo's src via `npx tsx`) that drives `awaitAnswerFromReads` against a SIMULATED site, and report where the wall-clock actually goes. Specifically:

1. **Model the site as a controllable timeline.** A simulated answer: appears fresh at time T0, grows by appending characters at a given token rate, and its LAST growth happens at time T_last. After T_last the site is done — it never grows again. Vary the growth interval (e.g. tokens every 40ms for 6 seconds) so you can separate "site time" from "our overhead".

2. **Split the total elapsed time into named buckets**, for several (growth-interval, pollMs) combinations:
   - `siteTime` = T_last - T0 (the simulated generation window; NOT ours)
   - `stabilityWait` = (time the loop declared "stable") - T_last  — this should be ~stableMs + a quantization remainder. THIS IS OUR BIGGEST SUSPECTED COST.
   - `quantizationRemainder` = stabilityWait - stableMs, explained by the fixed `pollMs` sleep: the loop can only test `nowMs - lastChange >= stableMs` once per poll tick, so it overshoots by up to pollMs.
   - `firstReadLatency` = time from loop start to the first read returning.

3. **Measure the per-read cost `R`** two ways, and report both:
   (a) with the simulated `read` resolving instantly (R≈0), and
   (b) with an artificially injected per-read cost of, say, 25 ms (a plausible CDP `page.evaluate` round trip). Then report how `R` shifts the stabilityWait — because `lastChange` is stamped at read COMPLETION, not at tick start, so a slow read changes the arithmetic. State plainly whether a slow read makes our overhead better or worse.

4. **Answer the decisive question:** at the DEFAULT settings (timeoutMs 30000, stableMs 1800, pollMs 400), what is the DETERMINISTIC post-generation overhead our readback adds to EVERY ask, in ms, as a range over your simulated cases? And what fraction of a 9201 ms duckduckgo round trip and a 24204 ms gemini round trip is that (compute both percentages, but label them as an upper bound on "our share" because those numbers also include transport and the site's own pre-first-token delay).

5. **Sweep pollMs** (100, 200, 400, 800) at fixed stableMs 1800 and report the stabilityWait for each. Then sweep stableMs (600, 1200, 1800, 2400) at fixed pollMs 400 and report stabilityWait for each. This quantifies the two knobs independently so a later decision can price them.

6. **Report the quantization overshoot distribution**: run >= 20 trials with jittered growth-end times (not aligned to the poll tick) and report mean / min / max of (stabilityWait - stableMs). This tells us how much a "poll faster" optimization could actually recover.

## CONSTRAINTS
- Every command: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED failure you report.
- Do NOT run `npm run test:unit`, `npm test`, or any suite. This is a shared box with concurrent lanes.
- Do NOT modify anything in /home/me/Documents/projects/ui2api. Read-only there; write only in /tmp.
- Do not commit, do not `git add`.
- Do not fabricate a number. Every figure you report must come from an actual printed run output you paste.

## WHAT TO RETURN
A compact report, max ~350 words:
- the bucket split for the default case, with the raw ms
- the two sweep tables (compact)
- the R-sensitivity verdict (does a slow read help or hurt our overhead)
- the headline: deterministic post-generation overhead per ask at defaults, as a range, and the % of each named round trip
- any code fact you found that contradicts the brief above (e.g. the actual stamping point of lastChange) — say it plainly if you find one.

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
Context on why the run was interrupted / resumed: Parent session restarted (codeg restart), which cascaded a cancel into this lane. Scratch dir /tmp/codeg-acp/2052-1d5445e2/readback-measure/ was wiped by the restart, so recreate it before writing. Repo tree is clean again. Continue the ORIGINAL measurement task.
