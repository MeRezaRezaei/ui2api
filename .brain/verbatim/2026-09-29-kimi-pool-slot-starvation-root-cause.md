READ-ONLY forensic investigation in repo /home/me/Documents/projects/ui2api. Do NOT edit, do NOT commit, do NOT restart services, do NOT write to data/. Report under /home/me/Documents/projects/ui2api/scripts/audit/ only if you write anything (prefer just reporting back).

CONTEXT (measured, trust this): The running promptd on 127.0.0.1:9797 has a PERMANENTLY WEDGED browser pool. `GET /status` shows pool busy=4 total=4 max=4, perSite={"kimi":{"idle":0,"busy":4,"total":4}}, and the 4 workers' busyMs climbing monotonically 282709 -> 333063 over 50s and NEVER releasing. Meanwhile a request to a DIFFERENT site (copilot) POST /v1/chat/completions returned completely EMPTY after 100s. So one site (kimi) is starving the entire service.

YOUR QUESTION: exactly WHY does a kimi request hold its pool slot forever instead of timing out and releasing?

Investigate in src/prompt/pool.ts and src/prompt/driver.ts and src/prompt/http.ts:
1. Is there ANY per-request or per-worker acquire deadline/watchdog that force-releases a worker whose request never settles? Or can a worker stay busy=1 indefinitely? Quote the code.
2. Trace the release path: where is `release()` called, and is it in a `finally`? Can a throw, a hang inside the driver (awaitAnswer never resolving), or an aborted HTTP client request leave a worker unreleased? Quote the exact lines.
3. What is the aggregate request deadline (UI2API_REQUEST_TIMEOUT_MS) and WHERE is it applied? Does it actually abort the in-flight browser work, or only the HTTP response? If the HTTP handler gives up but the driver promise keeps running, does the slot ever come back?
4. Look at `awaitAnswer` in driver.ts: does it have a bounded timeout, and what happens on timeout — does it return a value, throw, or hang? The observed message "no answer appeared on kimi within 60000ms" implies SOME timeout exists. Determine why a request that emits that message can STILL hold the slot.
5. Check the pool's reaper (UI2API_REAPER_INTERVAL_MS) — does it reap BUSY workers or only IDLE ones? Quote it.
6. Is there a "dedicated" worker concept (saw `"dedicated": false` in status) that could pin all 4 slots to one site?

Deliver: a precise root-cause chain with file:line citations and quoted code, naming the specific defect (e.g. "release() is not reached on path X"). State clearly whether this is a slot LEAK (never released) or a slot legitimately held by work that never finishes. Give the cheapest correct fix, but DO NOT implement it.
