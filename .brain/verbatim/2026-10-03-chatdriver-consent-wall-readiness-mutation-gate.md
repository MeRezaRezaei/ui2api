You are an L2 child in the ui2api repo at /home/me/Documents/projects/ui2api. Your job is to answer ONE question BY EXPERIMENT, and to build the mutation gate that proves the answer. The parent lane (L1) owns `src/prompt/driver.ts`.

NOTE: a previous run of this exact task died silently after 60s and left NOTHING in the tree (`git status` clean apart from an unrelated registry file, no `test/driver-send-readiness.test.ts`). So there is no prior work to trust or continue — start from scratch, and **write your test file EARLY and incrementally** (create the file with the first assertion, then add more) so that if you die again, usable residue survives.

## THE QUESTION
`ChatDriver.askOnce` has blind waits on the send path. The obvious latency win is to replace a fixed sleep with a real readiness signal. But a readiness signal that fires TOO EARLY is exactly the "silently dropped first send" bug this project has already hit on `tencent-aistudio` (documented in `capabilities/tencent-aistudio/manifest.json`: "cold-boot preComposeDelayMs 8000 (cold boot: sends typed before ~5-8s are silently dropped)").

**Your job: determine, with an executable experiment, whether any of the driver's blind waits can be replaced by a readiness signal WITHOUT reintroducing a dropped send — and specifically whether the 900ms consent-wall settle is safely replaceable.**

## THE SPECIFIC CANDIDATE UNDER TEST
`src/prompt/driver.ts` around lines 541-555, the consent-wall first-send path:

```ts
if (!this.profile.urlTemplate && this.profile.consentWall?.accept) {
  const wall = this.profile.consentWall;
  await this.page!.waitForTimeout(wall.waitMs ?? 1800);   // <-- BLIND, paid even when no wall appears
  const accept = this.page!.locator(wall.accept).first();
  const wallVisible = await accept.isVisible({ timeout: 1500 }).catch(() => false);
  if (wallVisible) {
    await accept.click({ timeout: 3000 }).catch(() => undefined);
    await this.page!.waitForTimeout(wall.settleMs ?? 900); // <-- BLIND, paid even when no wall appears
    /* re-send: click or Enter */
  }
}
```

Only ONE profile in the repo carries `consentWall`: `capabilities/duckduckgo/profile.json`. Verify that yourself.

The hypothesis to test: **replacing the two blind sleeps with a bounded POLL for the wall's appearance (poll `isVisible` every ~150ms up to the SAME `waitMs`/`settleMs` deadlines) is strictly safe**, because it can only make wall-DETECTION earlier — it can never cause a send to be dispatched earlier than the current code does. If that holds, the win is real: on a first send where the wall appears at ~200ms, the current code still pays the full 1800+900; a poll would pay ~350.

**Counter-hypothesis you MUST also test and either confirm or kill:** that polling changes the *negative* case (no wall ever appears). Currently, no wall => we pay 1800ms and then proceed with the answer readback, having sent once. If a poll-based version gave up early, we could send while the wall was still forming => the wall appears AFTER our check => the site's own JS swallows the send => the ask reads back nothing / a stale baseline => exactly the dropped-send class. So: does the poll keep the SAME total deadline? If yes, the negative case is unchanged.

## FILES YOU OWN
- `test/driver-send-readiness.test.ts` (new) — the experiment + the mutation gate.

## HARD RULES
1. **DO NOT EDIT `src/prompt/driver.ts` or ANY file under `src/`.** Other lanes own `src/runtime/dom-primitives.ts`, `src/prompt/pool.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/runtime/browser.ts`, and the parent owns `driver.ts`. You produce the EVIDENCE and a PROPOSED patch (as a code block in your report), not the applied change. If you think a src change is essential, say so and show the diff in your report instead of applying it.
2. No test may touch the real machine: NO real browser, NO network, NO `data/`, no Chrome launch. Pure in-process fakes with an injected clock or counted waits.
3. Every command MUST be prefixed `timeout -k 5 300`.
4. Run ONLY your own test file. NEVER `npm run test:unit` / `npm test` (CI's lane).
5. NEVER `git add`, NEVER commit.
6. Read `AGENTS.md`, `src/prompt/driver.ts`, and `capabilities/duckduckgo/profile.json` first.
7. NEVER fabricate, synthesize, or shortcut an answer. This is the project's non-negotiable core property. A "speedup" that stops pasting, stops pressing Enter, or returns something the page did not say is a catastrophic regression.

## THE MUTATION GATE — THE MOST IMPORTANT PART, AND IT IS NOT OPTIONAL
A test that only proves the happy path is worthless here. Your test file must contain a gate that is proven by MUTATION, and you must run the mutations and report the numbers.

Model the poll-until-visible decision as a small pure-ish function in your test file (mirroring the shape it would take in `driver.ts`), e.g.

```ts
export async function waitForWall(p: PageLike, accept: string, opts: {
  waitMs: number; settleMs: number; pollMs: number; isVisible: (sel: string) => Promise<boolean>;
  sleep: (ms: number) => Promise<void>;
}): Promise<{ appeared: boolean; waitedMs: number; clicked: boolean }>
```

Use an INJECTED `sleep` and an injected `isVisible` driven by a scripted virtual clock, so the test is deterministic and instant — do NOT burn real wall-clock in the test.

Then, in the test, build a fake site whose wall becomes visible at a SCRIPTED virtual time, and assert:

1. **EARLY-FIRE CASE (the one that matters).** The fake site only accepts the send AFTER the wall has been acknowledged; if we act before the wall forms, the fake site records `sentDropped: true` and returns NO answer. Script the wall to appear LATE relative to the naive signal — e.g. wall appears at 1400ms (near the `waitMs` deadline), plus a variant where a *naive* "composer is visible / element exists" readiness signal would fire at 0ms. Assert the poll does NOT fire early, the wall IS clicked, and `sentDropped === false`. Report the number.
2. **NO-WALL CASE.** The wall never appears. Assert the poll still burns the FULL `waitMs` budget (the deadline is unchanged) and the negative case is behaviourally identical to the current blind code.
3. **WALL-APPEARS-FAST.** Assert the poll returns early with a strictly smaller `waitedMs` than `waitMs + settleMs` — this is the WIN, measured.
4. **BOUND.** Assert `waitedMs` never exceeds `waitMs + settleMs` (the current worst case). A poll must never be SLOWER than the blind sleep.

THEN run MUTATIONS and report the numbers for each:
- **M1 (drop the deadline):** make the poll stop after N polls instead of at `waitMs`. Expected: the EARLY-FIRE / NO-WALL cases must go RED. Report how many assertions fail.
- **M2 (fire on first read):** make the readiness signal fire immediately on the first poll (the classic "optimistic" bug). Expected: the EARLY-FIRE case MUST go red. Report the count.
- **M3 (shrink the settle to 0):** remove the post-click settle entirely. Determine whether any assertion catches it — if NO assertion catches M3, say so PLAINLY and say the settle has no gate behind it (that is a real finding either way).
- **M4 (click without waiting for visibility):** click the accept unconditionally. Report what happens.

Report, per mutation: what you changed, the number of failing assertions, and the names of the failing test titles. If a mutation is NOT caught, that is a finding you must state, not hide.

## ALSO ANSWER (briefly, with code citations)
- Is there any genuine readiness signal available on the driver send path that the code already reads, which could replace `preComposeDelayMs` (the 8000ms tencent-aistudio cold-boot dwell) or the pre-send `50 + rand(150)`? If yes, which, and why is the blind wait still there? If no, say so — a DECLINE with reasons is a fully acceptable result and this project explicitly accepts one.
- Does the early-fire mutation you ran also apply to `preComposeDelayMs`? i.e. if tencent's 8000ms were replaced by a readiness signal, what would the mutation numbers be?

## REPORT BACK (~250 words)
- verdict on the consent-wall poll: SAFE (with the winning `waitedMs` numbers) or DECLINE (with the reason)
- the four mutation results as a compact table: mutation -> assertions failed -> which tests
- the preComposeDelayMs answer with the early-fire numbers
- which of your claims are measured vs. reasoned
- anything contradicting the brief you were given, plainly. You were told "pre-compose settle: `await this.page!.waitForTimeout(wall.settleMs ?? 900)` (line ~548) — a flat 900ms wait before composing" and "awaitAnswer at line ~561 with stableMs = 1800, pollMs = 400". Check both claims against the actual code and say whether they hold.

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
Context on why the run was interrupted / resumed: codeg restarted while this agent was working; continuing the interrupted run
