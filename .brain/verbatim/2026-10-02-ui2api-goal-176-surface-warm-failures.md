You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal (GOAL 176) end to end. An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves the work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, re-decide the goal, or touch files outside the list below.

## HARD RULES (these are not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out. DO NOT spawn sub-lanes.** Three previous lanes at this exact task fanned out, returned truncated results, and orphaned their own children — whose output is now permanently unrecoverable. You are ONE lane producing ONE result.
2. **NEVER `git add -A`, never `git commit`.** Leave every change in the working tree and report the exact file list. The orchestrator commits at fan-in. Other lanes share this worktree.
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`, sized to the command's real expected duration. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` and never `npm test` — the full suite is CI's lane and concurrent runs on this shared box cause `ERR_WORKER_INIT_FAILED` false failures.

## CONTEXT YOU DO NOT NEED TO REDISCOVER (measured by the orchestrator — this is why your budget goes to the edit, not to the investigation)

The goal text is in `.brain/verbatim-goals.md` under `GOAL 176`. The facts:

- `src/prompt/http.ts:893` reads exactly:
  `if (!opts.pool) await pool.warm().catch(() => undefined);`
  The comment at 891-892 states the intent honestly ("keep going — requests will open pages on demand") but the code discards EVERY rejection identically: a missing Chrome binary, a wrong profile path, an EACCES on the profile, and a site merely being down are one indistinguishable outcome — silence. The daemon then reports itself healthy while being structurally unable to open a page.

- `test/codefor-prose-table.test.ts:76-79` contains a prose comment asserting: *"NO BROWSER IS LAUNCHED anywhere in this file. `startPromptd` never calls `pool.warm()` (http.ts:530 constructs, :546 only starts the reaper)"*. **This is false**: `pool.warm()` IS called, at :893, and both cited lines are stale. The claim happens to be true only because every pool in that file is pre-built through the test seam, so `!opts.pool` is false. It is a comment, not a test, so nothing pins it and it can rot into a lie with the suite green.

- `test/chat-surface-merge.test.ts:44-46` and `:317` DEPEND on the current swallow: it starts a real daemon with `UI2API_ATTACH_PORT=1` specifically so boot-warm "fails fast". Your change must be measured against this file specifically.

## FILES YOU OWN (do not edit anything else)

- `src/prompt/http.ts`
- `test/codefor-prose-table.test.ts`
- `test/chat-surface-merge.test.ts`
- `test/pool-refusal-truth.test.ts`
- ONE new test file of your choosing for the new gate

## WHAT "DONE" MEANS HERE

1. **A warm failure is recorded and VISIBLE with its named cause, while the daemon still starts.** Do NOT turn the swallow into a hard refusal — that is a REGRESSION, not a fix: one unreachable site would take the whole service down, which is the exact outage class this repo already fixed once. "Keep going" is correct for a per-site warm failure; losing the REASON is the defect. Put the reason on the surface that already reports pool state (`/status` / `/health` or the pool's own status shape — read `src/prompt/pool.ts` and match whatever shape already exists rather than inventing one).
2. **The stale prose comment is corrected to the truth**, or better, replaced by something that cannot rot: if the "no browser is launched here" property can be asserted, assert it in a `test(...)`; if it genuinely cannot, say precisely why it holds (the seam) instead of citing line numbers that will rot again. **No stale `file:line` citations in a comment** — that is the defect class you are fixing.
3. **`chat-surface-merge.test.ts` still passes** after your change. Prove it: run it before and after.
4. **A gate that PROVES the reason is visible, and a MUTATION that shows the gate goes red when the reason is dropped.** Every gate in the last two waves shipped vacuous and was caught only by mutation; this one is not believed until you have watched it fail. Report the mutation's before/after numbers verbatim.

## REPORT BACK (concise, this is what survives)

- the exact file list changed
- the gate's test name and its pass count
- the mutation: what you changed to break it, and the pass/fail counts before and after
- anything you found that contradicts the facts above — say so plainly rather than working around it
