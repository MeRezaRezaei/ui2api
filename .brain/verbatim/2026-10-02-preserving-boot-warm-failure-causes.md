You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal (GOAL 178) end to end. An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, re-decide the goal, or touch files outside the list below.

## HARD RULES (not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out.** Previous lanes that fanned out returned truncated results and orphaned children whose output is permanently unrecoverable.
2. **NEVER `git add -A`, never `git commit`.** Leave changes in the working tree and report the exact file list. Another lane runs concurrently.
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` — full suite is CI's lane; concurrent runs on this box cause `ERR_WORKER_INIT_FAILED` false failures.
5. **NEVER commit `data/`, `.brain/`, or session material.** `data/sessions/` is the operator's real gitignored vault.
6. **If a new test file is created, add it to `scripts["test:unit"]` in `package.json` and fix the file count in `README.md` line ~203.** The GOAL 145 gate (`test/gate-wiring.test.ts`) FAILS CI otherwise — it reads TRACKED files, so an unregistered new test file is red until committed. This bit the last wave at fan-in.

## CONTEXT — DO NOT REDISCOVER THIS

Full goal text: `.brain/verbatim-goals.md` under `GOAL 178`. The measured facts:

- `ChatPool.warm()` in `src/prompt/pool.ts` absorbs a per-page failure with a `try/catch { break }`. That is why `pool.warm()` never rejects, which is why `.catch(() => undefined)` at `src/prompt/http.ts:893` was VACUOUS — three lanes were pointed at a swallow that could not swallow.
- GOAL 176 (commit `56a2318`, already landed) added a `bootWarm` block to `/status` and `/health` reporting `{attempted, ok, idlePages, browser, reason}`. Its `reason` is composed from the pool's state read AFTER the attempt (idle pages + the pool's own liveness probe + attach mode). That is an INFERENCE. When the real cause was an EACCES on the profile or a missing Chrome binary, it reports "cold pool / attach mode".

## THE TARGET STATE

`warm()` returns a per-site outcome carrying the real cause — something like `{opened, failed, reason}` per site — and `bootWarmBlock` composes its report from THAT rather than from pool state read afterwards. The failure mode to PRESERVE is GOAL 176's: still best-effort, the daemon still starts, never a hard refusal.

## THE HAZARD — THIS IS THE REASON IT WAS LEFT ALONE, AND YOU MUST NOT UNDO IT

The per-page `try/catch { break }` is almost certainly load-bearing: it stops a boot warm from hanging on one dead site. Removing it to recover the reason would REINTRODUCE the 4.77-hour pool wedge (GOAL 156), where a single unbounded `page.evaluate` held a pool slot forever and turned one wedged site into a whole-service outage.

**The catch MUST survive. Only its DISCARD has to change** — capture the cause, then break exactly as before.

**You must PROVE this by mutation, not by argument:** before you touch `warm()`, find the test that covers the wedge/bound behaviour, then DELETE the catch, show that test goes RED, and RESTORE it. Report those numbers. If you cannot find such a test, say so plainly — that is itself a finding, because it means the wedge behaviour is currently unpinned.

## FILES YOU OWN

- `src/prompt/pool.ts`
- `src/prompt/http.ts` (only the `bootWarmBlock` composition — a concurrent lane is NOT active now, but keep this edit minimal)
- the pool/wedge test you find, plus ONE new test file if needed

## WHAT "DONE" MEANS

1. A failed page open carries its REAL cause to `/status` and `/health`.
2. The wedge catch survives, proven by a mutation you watched go red.
3. A gate that goes red when the cause is dropped or replaced by a generic string — report before/after numbers verbatim.
4. `test/requirements.test.ts`, `test/chrome-point-of-use.test.ts` and any pool tests still pass.

## REPORT BACK (concise — this is what survives)

- the exact file list changed
- the wedge test you used, and its mutation numbers (delete the catch → ? ; restored → ?)
- your new gate's test name, pass count, and its mutation numbers
- before/after of a real `/health` `bootWarm.reason` on a forced failure, if you can produce one cheaply
- anything that contradicts the facts above — say it plainly rather than working around it
