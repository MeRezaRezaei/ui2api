Repo: /home/me/Documents/projects/ui2api. READ-ONLY task. You own NO files; do not modify anything, do not commit, do not run git add.

GOAL: Determine whether the pool's "reaper" (idle-page cleanup, claimed via UI2API_REAPER_INTERVAL_MS) is a REAL reaper of idle pages, or merely a health-sweep, and exactly what accumulates over days of uptime.

Do this:
1. Read src/prompt/pool.ts fully. Distinguish carefully between: (a) the idle-page REAPER (does it close/evict pages that sit idle too long?) and (b) the health SWEEP/liveness probe (which seems to check dead pages and respawn). The live /status reported "lastSweep: swept 0 idle page(s), none dead" and "reaper: running" — determine whether a genuinely-idle-but-healthy page is ever closed.
2. Report with file:line: where reaperMs is read, where the timer is started/stopped, what the tick actually DOES to an idle-but-healthy page, and whether there is any idle-age threshold (a "page older than X ms and idle" condition) at all. If there is NO idle-age eviction, say so plainly and name the evidence.
3. Determine what accumulates: do idle pages, browser contexts, or page objects grow without bound in a long-lived Chrome? What is the cap, if any, on total pages per site / per host? Give file:line for the cap.
4. Check whether the reaper timer is unref'd/cleared (does it keep the process alive, is it stopped on pool.close()).

RULES: Bound every command with a real timeout (e.g. `timeout -k 5 20 ...`). Do not launch a browser. Do not run the test suite. Do not curl the live service. Reading + rg only.

RETURN a compact report: (a) is the reaper real (yes/no/partial) with the single sentence of evidence and file:line, (b) the exact idle-eviction condition or its absence, (c) what accumulates and any cap with file:line, (d) timer lifecycle. Mark anything unproven as UNPROVEN.
