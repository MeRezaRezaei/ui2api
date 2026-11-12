Repo /home/me/Documents/projects/ui2api. READ-ONLY audit, no edits, no commits, no service restarts, no browser of your own. A live promptd is already running on 127.0.0.1:9797 — you may issue READ-ONLY GETs against it (no POST /v1/chat/completions that would drive a browser; avoid POST entirely except if you argue it is unavoidable).

Goal: a definitive, verbatim inventory of the OPERATOR/DEBUG surfaces, and a verdict per field on whether it is a mechanism leak or legitimate consumer-facing information.

Surfaces to inventory with EXACT response text (curl -s and quote, plus the `file:line` that emits it):
- `GET /health`, `GET /status`, `GET /requirements`, `GET /accounts`, `GET /accounts?site=gemini`, `GET /capabilities?site=gemini`, `GET /capabilities/gemini`, `GET /registry`, `GET /v1/models`, `GET /sites`, `GET /promptd` docs if any.

For each JSON field that appears, rule: LEAK (a consumer/agent is forced to know there is a browser, a filesystem path, a port, a session vault, a Chrome daemon, DOM selectors, an anti-bot vendor, a pool, or our internal goal-numbers) or LEGITIMATE (useful, non-mechanical, and no special-casing forced on the consumer). Reasoning required, one line each.

Pay special attention to and quote exactly:
- any filesystem path (grep the bodies for `/home/`, `/usr/bin`, `.ts`),
- `browserProbe`, `chromeNoSandbox`, `headful`, `realProfileInPlay`, `vault.root`, `profileDir`,
- the `VAULT_ANONYMOUS` string in `src/runtime/session-store.ts` and everywhere it is reused,
- `/registry` `via` / `evidence` / `scope` prose (cookie names, localStorage keys, request headers, anti-bot vendors, Xvfb),
- `/registry` `method` / `dispatch` fields and raw CSS selectors in descriptions,
- anything gated vs not gated by the bearer token (`UI2API_PROMPTD_TOKEN` is currently unset — state that),
- the 504 timeout message naming `UI2API_REQUEST_TIMEOUT_MS` (`http.ts` around line 1330) and whether on a `stream:true` request it can land after a 200 header write.

Also answer: which of these surfaces are reachable with NO token from a non-loopback bind, and is the bind loopback-only by default (`file:line`).

Every claim needs a quoted body or a file:line. Label anything unproven as `unverified`. Return markdown, worst leak first, then the per-field verdict table.
