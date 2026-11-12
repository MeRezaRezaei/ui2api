You are an L2 audit agent in /home/me/Documents/projects/ui2api (read-only; you OWN NO FILE — write no files at all, edit nothing, commit nothing, start no service, do not drive a browser).

GOAL: find every place a CONSUMER of the OpenAI-compatible HTTP surface can receive a string that forces them to know the mechanism. The mechanism = a headed Chrome on a virtual display, a vault of replayed sessions, DOM selectors, anti-bot posture, replay-not-streaming, a warm page pool.

SCOPE (your slice only): the /v1 HTTP surface error paths in src/prompt/openai.ts and its error sources in src/prompt/http.ts, src/prompt/driver.ts, src/prompt/pool.ts, src/prompt/registry.ts, src/runtime/session-store.ts, src/runtime/requirements.ts, src/runtime/browser.ts, src/prompt/posture.ts, src/runtime/ssrf.ts.

For EVERY consumer-visible error/refusal path report:
- file:line
- the EXACT literal text or template that can reach the wire
- the HTTP status + error `code` it produces
- whether it is reachable (which function emits it) or dead code
- whether it is a CONSUMER path (the /v1 OpenAI surface, or any unauthenticated HTTP path) or an OPERATOR path (CLI stdout, a token-gated endpoint). The distinction matters: naming the chrome user in a `ui2api chrome status` CLI line is legitimate; naming it in a /v1 502 body is a leak.

Pay special attention to: any `e.message` or `String(e)` placed on the wire; rethrow sites (`throw new Error(lastErr)`); any allowlist that deliberately PRESERVES a shaped message onto the wire (e.g. SHAPE_MESSAGES, loginGatedResult, no_stored_account); the 504 aggregate-deadline path including the `stream:true` case where headers are already written; the 404 unknown-site roster.

Also list: which of the strings are secrets/credentials-adjacent (cookie names, localStorage keys, request headers, OAuth code_challenge/state, account emails) that would end up in a body.

Every item must be cited at file:line with the exact text, verified by reading the file (do not guess). If you cannot prove reachability, label it `unverified`.

Report back a compact ordered list: file:line | exact text | status/code | CONSUMER or OPERATOR | note. Nothing else. Do not write any file.
