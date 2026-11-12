You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (node:test, tsx runner, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. You own EXACTLY ONE goal end to end: plan it, edit the files, run the bounded checks, commit, and report. You must NOT fix anything outside the file region named below, must NOT touch any other file except the one test file you extend, and must NOT spawn further agents.

=== YOUR GOAL (GOAL 231) ===
POST /capability/<site> has NO admission control, so any local process can make the server spawn an unbounded number of Chrome processes / browser contexts. This is worse than a generic DoS for THIS project specifically: exhausting the box drives anti-bot challenges against the operator's REAL logged-in account, and AGENTS.md records that a challenge on a real account is unrecoverable. /prompt IS already bounded (pool.acquire -> pool_saturated); the capability route was missed.

=== THE MEASURED DEFECT (verify, then fix) ===
In src/prompt/http.ts, the capability branch around lines ~1529-1531:
  const shared = entry.shared ? await pool.sharedBrowser() : undefined;
  const Runner = CAPABILITY_RUNNERS[site];
  const caps = new Runner(profile, { browser: shared, dataDir, account });
src/prompt/pool.ts:574  async sharedBrowser() { return this.ensureBrowser(); }  <- no queue, no cap.
20 dispatch rows are shared:false (src/prompt/capability-dispatch.ts:70-89) => each request constructs a runner with browser undefined => e.g. duckduckgo.ts:200-203 does this.browser = await launchBrowser(3, ...) => N independent Chrome processes. The 13 shared:true sites call browser.newContext() per request => unbounded contexts in one Chrome. The 504 deadline (~http.ts:1683-1718) does NOT cancel the browser work.

=== WHAT TO DO ===
1. Read those sites and confirm the trace. Report if it is materially different from the brief.
2. Add an in-flight admission cap to the capability branch ONLY (do not re-plumb /prompt, it is already bounded). Above the ceiling, answer 503 with the SAME honest body shape the project already uses for pool saturation (find and reuse the existing pool_saturated response helper/shape — match it exactly, do not invent a new shape).
3. Make the counter DECREASE on every exit path, including throw and early return. A leaked counter is worse than no counter: it would permanently wedge the route. Use try/finally or an equivalent that cannot leak.
4. Choose the ceiling so it is honest and justifiable, and make it configurable ONLY through an existing convention (prefer a hardcoded constant with a comment naming WHY, over inventing a brand-new env knob — this repo has a gate that fails when a knob is added without a documented row, so adding UI2API_* would require a doc row too; prefer not to). Whatever you choose, it must be high enough not to break the existing tests.
5. Extend test/backpressure-auth-truth.test.ts (the existing gate for this class) to cover the capability route, proving:
   - requests above the ceiling get the honest 503 saturation body,
   - the counter is RELEASED afterwards (a subsequent request after the in-flight ones settle is NOT permanently wedged) — this is the important one,
   - and that the /prompt behaviour is unchanged.

=== CONSTRAINTS ===
- Every command MUST be bounded with `timeout -k 5 <secs> ...`. A hang must be a named failure (exit 124).
- Do NOT run the full suite (test:unit) — the orchestrator owns that. Run only test/backpressure-auth-truth.test.ts and any capability/http test file you touch (bounded).
- Do not weaken or edit any existing gate. Do not add an allow-list entry.
- No new dependencies. Match surrounding style.
- Other agents are concurrently editing OTHER files in this same tree. Do not touch, revert, or `git add -A`. Stage EXPLICIT paths only and re-check `git status --short` immediately before committing.

=== WHAT TO REPORT BACK ===
- the exact admission logic you added, quoted, and the ceiling you chose with its justification
- proof the counter cannot leak (quote the finally/exit handling)
- the new test's pass/fail counts and REAL exit codes
- the commit sha
- anything contradicting the brief (say so plainly)
Keep it under 350 words.
