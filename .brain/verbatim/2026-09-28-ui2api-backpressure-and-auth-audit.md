Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do NOT run `deploy.sh`, do not write to `data/`.

## FILE OWNERSHIP
You own NO existing file. You may create `test/backpressure-auth-truth.test.ts` and reports under `scripts/audit/`. Do NOT modify `src/**` or any existing `test/**` — REPORT exact changes instead.

## THE FRICTION — one shared browser, no authentication, and a pool never loaded
ONE Chrome (`ui2api-chrome`, port 9222) serves every request. The daemon binds `127.0.0.1:9797` with a bearer token that is currently **UNSET** — `/status` posture measured `auth: "localhost-only"` with the warning *"no bearer token set — reachable by anything that can reach the bind address"*.

And the documented pool knobs (`UI2API_POOL_MIN`, `UI2API_POOL_MAX`, `UI2API_POOL_MAX_WAITERS`, `UI2API_POOL_WAITER_TIMEOUT_MS`, `UI2API_REAPER_INTERVAL_MS`) have **never been exercised under load**. A limit that has never been hit is a guess.

1. **Backpressure under real concurrency.** Fire N concurrent requests and measure: how many served, how many queued, how many REFUSED, and whether it degrades gracefully or falls over. **Bound every request with a real timeout. Do not hammer a real site** — prefer a cheap, anonymous, or non-browser endpoint; if every path touches a real site, say so and measure the CHEAPEST one only, at low N.
2. **The unauthenticated exposure, stated precisely.** Verify the actual bind (127.0.0.1 only, or wider), what an off-host caller could reach, and what an unauthenticated caller can DO. Be exact: a read-only `/registry` is a much smaller problem than `POST /prompt` or a mutating capability. Enumerate the routes and their effects.
3. **Which pool knobs are DEAD.** Grep the real read sites and compare with the docs. A knob nothing reads cannot be reasoned about; a knob read once at startup is not a control.
4. **Is the reaper real?** `UI2API_REAPER_INTERVAL_MS` claims an idle-page reaper. Determine whether idle pages are actually reaped or whether pages accumulate for the life of the long-lived Chrome — a leak that only appears after days of uptime, which is exactly the class that survives to production.

## WRITE `test/backpressure-auth-truth.test.ts`
- every documented pool knob is READ somewhere — name the `file:line` of each read; a knob read by NOTHING must be a FAILURE, not a shrug;
- the bind is `127.0.0.1`, and the auth gate is genuinely enforced when a token IS set (verify by reading the gate; do NOT change the running service's config);
- the reaper, if claimed, is reachable and bounded;
- anti-vacuity: it must FAIL if the knob list is empty. Show the reds.
- **Do not assert a specific concurrency number.** "Handles 50" is a measurement of this box, not a property, and it will rot.

## RULES
- Bound EVERY request with a real timeout. Do not run the full suite. Do not launch your own browser. Do not set a token on the running service.
- `npm run typecheck` stays at 0.

## REPORT BACK
- Lead with: what happens under real concurrency, with numbers, and whether it degrades or falls over.
- The unauthenticated exposure, precisely (bind, routes, what an off-host caller could do).
- Every pool knob: read or dead, with `file:line`.
- Whether the reaper is real, and what accumulates if not.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What you could not measure, and why.
