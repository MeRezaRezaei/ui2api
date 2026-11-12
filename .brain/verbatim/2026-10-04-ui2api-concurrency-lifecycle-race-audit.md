READ-ONLY friction hunt in the TypeScript repo /home/me/Documents/projects/ui2api. Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a ranked list of findings. Do NOT edit any file, do NOT commit, do NOT spawn agents.

LENS: CONCURRENCY, RESOURCE LIFECYCLE, AND RACES. This project drives a real Chrome and runs a
warm page pool, so lifecycle bugs are where the damage is. Hunt for:
- a resource acquired on one path and released on another (a browser, a context, a socket, a temp dir,
  a lock, a timer) — enumerate the exits and find the one that misses
- a counter incremented without a guaranteed decrement, or decremented twice
- a promise awaited in one branch and orphaned in another
- an unhandled rejection, or a catch that swallows a real failure
- a listener or interval registered per-request and never removed (a leak that compounds)
- a race: two writers to one file/field with no ordering; read-then-write with no atomicity; a
  read-back that verifies before the write settles
- anything that only works because requests happen to arrive in a lucky order

Key places: src/prompt/pool.ts (warm pool, acquire/release, reaper), src/prompt/http.ts (request
lifecycle, shutdown grace), src/prompt/driver.ts, src/runtime/browser.ts, src/runtime/chrome-daemon.ts,
src/runtime/session-store.ts, src/hub/*.ts, src/registry/*.ts, src/generator/*.ts.

METHOD: read the code, do not pattern-match. For each candidate, trace EVERY exit path (early return,
throw, catch, timeout) and say which one leaks. Prefer candidates you can state a concrete failure
for (what breaks, under what timing).

ALREADY FIXED — do not re-report, but DO verify they stayed fixed and say so in one line each:
pool_saturated backpressure on /prompt; GOAL 231's admitCapability in-flight cap on
POST /capability/<site> (ceiling 8, idempotent release from finally); promptd's shutdown grace;
ACP and hub request-body caps (1e6 each).

FOR EACH FINDING report exactly:
1. file:line
2. the exact quoted code
3. the concrete failure: who hits it, under what timing, what breaks
4. whether an existing gate already covers it (name it if so)
5. cheapness of fix + the gate that would keep it fixed

RANK by blast_radius x likelihood x cheapness, WORST FIRST. If you find nothing real in a sub-area, say
so plainly rather than padding. Max 350 words.
