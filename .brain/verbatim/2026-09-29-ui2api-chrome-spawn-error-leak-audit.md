READ-ONLY audit of /home/me/Documents/projects/ui2api. No edits, no commits, no test runs, no typecheck, NO SERVICES RESTARTED, NO BROWSER LAUNCH. Do not modify any file.

THIS IS THE MOST IMPORTANT DELIVERABLE OF THE AUDIT. Be rigorous. Quote evidence at EVERY step. Work efficiently: use targeted grep, then read only the relevant regions — do not read whole large files line by line.

CONTEXT: recent commits: `4967d9d 23 orphaned Chrome processes were the symptom; the only supported browser is now the ui2api daemon` and `0b1f7f4 a slot is a capacity, not a cache`. So a recently-added error that REFUSES to spawn a browser was added. The project drives Chrome owned by a dedicated OS user `ui2api` (uid 1010) exposing a CDP daemon port (default 9222). Relevant knobs: UI2API_CHROME_USER, UI2API_ATTACH_PORT, UI2API_DAEMON_PORT, UI2API_CHROME_DAEMON_STATE. Key files: src/runtime/chrome-daemon.ts (390 lines), src/runtime/chrome-owner.ts, src/runtime/browser.ts (585 lines), src/prompt/pool.ts (840 lines), src/prompt/posture.ts.

STEP 1 — FIND THE ERROR.
Run: `grep -rn "throw new Error" src/runtime/chrome-daemon.ts src/runtime/browser.ts src/runtime/chrome-owner.ts src/prompt/pool.ts src/prompt/posture.ts src/cli.ts`
Also try `git log --oneline -8 -- src/runtime/chrome-daemon.ts` and `git log -S"refus" --oneline` to identify the NEWEST refused-spawn error.
Quote the EXACT string with file:line. List all candidates and say which is newest.

STEP 2 — DETERMINE EVERY PATH IT REACHES. This is the deliverable. Trace the ACTUAL call chain upward from the throwing function. Answer precisely: does the error EVER land in an HTTP RESPONSE BODY, or is it ONLY printed by the CLI / written to a log?

For each of these four surfaces, decide whether the error can appear in the response BODY:
  a) POST /v1/chat/completions — src/prompt/openai.ts. Its catch at ~961-965 serializes e.message verbatim: `const msg = e instanceof Error ? e.message : String(e);` then `sendJson(res, 502, { error: { message: msg, type:"server_error", code:"ui2api_driver_error", param:null } })`. Determine whether the throwing function is called INSIDE that try block, or is caught earlier and converted to a non-throwing structured result.
  b) POST /prompt — src/prompt/http.ts. Find its own catch and what it does with e.message.
  c) GET /health — src/prompt/http.ts
  d) GET /status — src/prompt/http.ts

Determine which of these three outcomes applies, and PROVE it with quoted code:
  (a) propagates as a THROW and is serialized verbatim into an HTTP body -> LEAK
  (b) caught and converted into a structured field/status (e.g. a health `not-ready` verdict with a reason string) -> controlled leak only if the reason string IS copied into the body; prove either way
  c) only reachable from the CLI command path (src/cli.ts), never from an HTTP handler -> CLI-ONLY, NOT a consumer leak

ALSO: check whether /health and /status report chrome-daemon or chrome-owner status, and whether they put error TEXT (or a daemon status message) into the response body. Quote those response-building lines exactly.

OUTPUT:
1. "SPAWN ERROR VERDICT" — an explicit one-line answer PER ENDPOINT (a/b/c/d): does it reach an HTTP response body? YES/NO, each backed by a quoted code line.
2. Compact markdown list: exact error string(s), file:line, quoted verbatim.
3. Plain statement of whether the message leaks mechanism (chrome user, daemon, CDP port, warm pool) to a consumer — and if CLI-only, say so plainly.

Quote every string EXACTLY from the files. If you cannot prove a path, write `unverified` instead of guessing.
