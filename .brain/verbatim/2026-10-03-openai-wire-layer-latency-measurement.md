You are an **L1 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own **ONE latency slice: the OpenAI-compatible wire surface**. You are cleared to spawn your own sub-agents.

## NESTING CONTRACT (you are L1; your children are L2; depth cap 5, we are at 2)
**You MAY spawn up to 2 L2 children and you SHOULD** — split *measure* from *implement+prove*.
**You MUST collect every child** — re-arm `get_delegation_status` with `task_ids` and `wait_ms` (1-2 per call) until terminal. If you spawn none, say why.

## YOUR SLICE — measured facts, do NOT re-derive
`src/prompt/openai.ts` and `src/prompt/http.ts`. This is the surface external consumers call:
- `GET /v1/models`, `POST /v1/chat/completions` (`stream:true` replays the finished DOM-rendered answer as SSE), `GET /registry`, `GET /status`, `GET /health`.
- **Since GOAL 159, `/v1/models` only advertises models whose measurement record says they ANSWER** — currently **4 of 22** — and `answerableChatSurface` / `readModelVerification()` are computed per request path. `bootWarmBlock` (GOAL 176) composes a status block, and `pool.warm()` now returns a `WarmOutcome` (GOAL 178).
- The bounded in-memory request log is `UI2API_REQUEST_LOG` (a ring); the aggregate per-request deadline is `UI2API_REQUEST_TIMEOUT_MS`.

**The question you own: how much overhead does OUR own wire layer add per request — repeated record/registry computation, redundant file reads, per-request allocation — on top of the site's own generation time?** Measure first.

## FILES YOU OWN
`src/prompt/openai.ts`, `src/prompt/http.ts`, and ONE new test file. Other lanes are concurrently editing `src/runtime/dom-primitives.ts`, `src/prompt/pool.ts`, `src/prompt/driver.ts`, `src/runtime/browser.ts`. **Stay out of those.**

## HARD CONSTRAINTS — this product must never lie
1. **NEVER fabricate or synthesize an answer.** `/v1/chat/completions` streams the answer **read off the page**. Streaming must remain a replay of real text.
2. **A model that cannot answer must not be advertised** (GOAL 159's decision). **Caching that record makes it STALE, and a stale advertisement is a promise the daemon cannot keep** — if you cache, you must prove the staleness bound is honest and reported. `readModelVerification()` already computes `ageDays`; use it rather than inventing a TTL.
3. **NEVER lower `UI2API_REQUEST_TIMEOUT_MS`'s protection or remove the bounded ring.** An unbounded log is a memory leak on a long-lived daemon.
4. **Never weaken a gate to make a test pass.**
5. Every command: `timeout -k 5 300 <cmd>`.
6. Run ONLY your own test file. Never `npm run test:unit` — CI's lane.
7. NEVER commit / `git add -A`. Leave work in the tree; report the file list.

## THE TRAP, stated plainly
The obvious "speedup" here is to **cache `/v1/models` and `/registry`**. That is legitimate ONLY if the cache cannot outlive its truth. **A cached model list that says 4 models answer, after the operator re-signed-in and 12 now answer, is the daemon lying to every consumer** — and this project's core property is that it must never claim what it cannot back. **If you cache, the staleness must be VISIBLE in the response, not hidden.** If you cannot make it honest, decline the optimization and say so.

**A DECLINE IS AN ACCEPTED RESULT** and is a real outcome here — an unmeasured cache is worse than a slow honest read.

## REPORT BACK (~250 words, a summary not a transcript)
- the wire-layer overhead per request, with numbers
- your verdict: OPTIMIZE or DECLINE, first line
- if OPTIMIZE: what changed, before/after, gate mutation numbers, and **how staleness stays visible**
- which children you spawned and their one-line results
- anything contradicting the facts above — say it plainly
