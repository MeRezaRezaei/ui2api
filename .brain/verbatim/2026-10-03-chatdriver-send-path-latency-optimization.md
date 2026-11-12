You are an **L1 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own **ONE latency slice: the driver's per-request send path**. You are cleared to spawn your own sub-agents.

## NESTING CONTRACT (you are L1; your children are L2; depth cap 5, we are at 2)
**You MAY spawn up to 2 L2 children and you SHOULD** — split *measure* from *implement+prove*.
**You MUST collect every child** — re-arm `get_delegation_status` with `task_ids` and `wait_ms` (1-2 per call) until terminal. If you spawn none, say why.

## YOUR SLICE — measured facts, do NOT re-derive these
`src/prompt/driver.ts`, the ChatDriver. Known per-request costs on the path to the site's answer:
- **pre-compose settle: `await this.page!.waitForTimeout(wall.settleMs ?? 900)`** (line ~548) — a flat 900ms wait before composing.
- a fresh readback baseline per prompt (`baseline = undefined` when the answer region is unreadable, line ~501), then `this.dom.awaitAnswer(...)` at line ~561 with `stableMs = 1800`, `pollMs = 400`, `timeoutMs = 30000`.
- `preComposeDelayMs` exists per profile (tencent-aistudio uses `8000` for a known cold-boot), and there is a consent-wall first-send path.
- real measured end-to-end: **gemini 24204ms, duckduckgo 9201ms**.

**The question you own: of one request's wall-clock, how much is OUR fixed padding (`settleMs`, pre-compose delays, retries) versus the site's actual generation time?** Answer that FIRST, by measurement, and separate the two honestly.

## FILES YOU OWN
`src/prompt/driver.ts` and ONE new test file. Other lanes are concurrently editing `src/runtime/dom-primitives.ts`, `src/prompt/pool.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/runtime/browser.ts`. **Stay out of those.**

## HARD CONSTRAINTS — this product must never lie
1. **NO exported signature changes.** `http.ts` and the capability runners call the driver.
2. **NEVER fabricate, synthesize, or shortcut an answer.** The non-negotiable core property of this project is **no fabricated traffic**: we drive the site's own JS and read the answer back off the page. Any "speedup" that stops pasting, stops pressing Enter, or returns something the page did not say is a catastrophic regression. **This is the lane most likely to be tempted by a cheat — do not.**
3. **Never weaken a gate to make a test pass.**
4. Every command: `timeout -k 5 300 <cmd>`.
5. Run ONLY your own test file. Never `npm run test:unit` — CI's lane.
6. NEVER commit / `git add -A`. Leave work in the tree; report the file list.
7. No test may read the real machine.

## THE HARD PART, and it is where the honest answer probably lives
`settleMs` is a **blind wait**. Making it adaptive (wait for a real readiness signal instead of a fixed sleep) is the obvious win — **but a readiness signal that fires too early is exactly the "dropped first send" bug this project has already hit**, where a typed prompt is silently discarded by the site. If you go adaptive, the gate must prove the early-fire case is caught, by mutation.

**A DECLINE IS AN ACCEPTED RESULT.** If the padding is already minimal or is protecting against a known-drop bug, prove that with numbers and keep it.

## REPORT BACK (~250 words, a summary not a transcript)
- the split: fixed padding vs site generation time, with numbers
- your verdict: OPTIMIZE or DECLINE, first line
- if OPTIMIZE: what changed, before/after on a fixture, and the gate's mutation numbers **including the early-fire case**
- which children you spawned and their one-line results
- anything contradicting the facts above — say it plainly
