Repo /home/me/Documents/projects/ui2api. READ-ONLY audit, no edits, no commits, no services restarted, no browser.

Goal: enumerate EVERY string that can reach a consumer of the OpenAI-compatible surface (`src/prompt/openai.ts`, mounted on 127.0.0.1:9797) as part of a RESPONSE BODY, and say which are mechanism leaks (a consumer is forced to know there is a browser, a DOM, a session vault, a warm pool, an anti-bot posture, or replay-not-streaming) vs which are legitimate.

Specifically:
1. `src/prompt/driver.ts` and the capability runners (`src/capabilities/*.ts`): every `throw new Error(...)` / message template that can be caught by the `catch` at `src/prompt/openai.ts:~961-965` and serialized verbatim into a 502. Give `file:line` + the EXACT template text for each. Also anything rethrown from a stored Playwright error (e.g. `throw new Error(lastErr)`).
2. Find the RECENTLY ADDED refused-browser-spawn error (search for messages naming the chrome user, the daemon, and the port, e.g. in `src/runtime/chrome-daemon.ts` or `src/runtime/browser.ts` or `src/prompt/pool.ts`). Quote it exactly with `file:line`. Then determine EVERY path it can reach: does it ever land in an HTTP response body (`/prompt`, `/v1/chat/completions`, `/health`, `/status`), or is it only ever printed by the CLI? Trace the actual call chain and quote the evidence. This distinction is the important deliverable.
3. Any other place in `src/` where an `Error` message or a string is copied into a JSON response body (grep for `sendJson`, `writeHead`, `res.end`, `message:`).

Rules: every claim needs file:line and a quoted string. If you cannot prove something, write `unverified`. Do not run the test suite. Do not run typecheck. Return a compact markdown list, worst first, plus the exact spawn-error path verdict.
