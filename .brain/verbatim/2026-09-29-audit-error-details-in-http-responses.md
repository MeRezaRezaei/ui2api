READ-ONLY audit of /home/me/Documents/projects/ui2api. No edits, no commits, no test runs, no typecheck, no services, no browser. Do not modify any file.

GOAL: find EVERY place in `src/` where an Error message or an internal-detail string is copied into a JSON HTTP RESPONSE BODY, beyond the two files others are covering (`src/prompt/driver.ts` and `src/capabilities/*.ts` — SKIP those two, they are covered elsewhere).

ALREADY KNOWN, do not re-report as new:
  - src/prompt/openai.ts:961-965 catch -> `sendJson(res, 502, { error: { message: msg, ... code:"ui2api_driver_error" }})`
  - src/prompt/openai.ts:975-982 terminal 404 with message `unknown endpoint ${req.method} ${url}; ui2api serves GET /v1/models and POST /v1/chat/completions`

METHOD — sweep these response-writing primitives across `src/` (EXCLUDING driver.ts and src/capabilities/):
  grep -rn "sendJson" src/
  grep -rn "writeHead" src/
  grep -rn "res.end" src/
  grep -rn "JSON.stringify" src/
  grep -rn "message:" src/
Focus on the HTTP server files primarily: src/prompt/http.ts, src/prompt/openai.ts, src/hub/*.ts, src/plugin/*.ts, src/runtime/*.ts. Also check any `text/plain` or string body writes.

FOR EACH response body that carries an internally-derived string, report:
  - exact `file:line` of the response-building call
  - the EXACT quoted string or template (preserve backticks and `${}` holes)
  - WHERE the string came from (a literal? an `e.message`? a status object field? a daemon/requirements verdict? a site page text?)
  - the endpoint + status code
  - classification: MECHANISM LEAK vs LEGITIMATE, where
      MECHANISM LEAK = the body forces the consumer to know there is a browser, DOM/CSS selector, session vault, cookie/localStorage replay, warm pool, anti-bot/stealth posture, headed-vs-headless display, CDP/chrome daemon, or the replay-not-streaming nature of answers. Examples that count as leaks: naming a selector, naming a file path on disk, naming the `ui2api` OS user, naming a CDP port, saying "chrome daemon not running", echoing a Playwright error, echoing an internal URL, naming `data/sessions/...` vault paths.
      LEGITIMATE = protocol-level, actionable without internals (unknown site id, missing required field, unsupported capability, body too large, unauthorized, rate limited, not found).

HIGH-VALUE TARGETS to inspect specifically (do not limit yourself to these):
  - `GET /status` and `GET /health` in src/prompt/http.ts — do they expose headful/headlessDegraded/attach port/daemon/pool/posture internals? Quote the exact JSON shape.
  - `GET /requirements` (the requirements/doctor surface, src/runtime/requirements.ts) — does its body carry named OS-level reasons, chrome user, executable paths, or vault paths? Quote.
  - `GET /capabilities?site=` — the `probed:false` + named reason path (validateCapabilityReportShape).
  - account resolution errors (GOAL 51 named message `no stored account ... available: [...]`) — does that leak vault internals?
  - src/hub/*.ts (src/hub/api.ts, src/hub/server.ts) — publish/module-gate refusal messages.
  - any place `String(e)` or `e.message` is used.
  - src/plugin/*.ts serving paths.

OUTPUT: compact markdown list, WORST FIRST (biggest consumer-facing mechanism leak at top). Each item: `file:line` | endpoint+status | EXACT quoted string | source of the string | LEAK/LEGIT + one-line why. Then a short summary: how many response bodies carry mechanism-leaking strings, and the single worst offender. If a claim is not provable from the code, write `unverified`. Quote strings EXACTLY — copy them from the files, do not paraphrase or abbreviate.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
