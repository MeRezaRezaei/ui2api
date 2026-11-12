READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, commit, build, typecheck, run tests, start services, or launch a browser. Every command must be bounded with `timeout -k 5 <secs> <cmd>` (use e.g. 60 for grep).

GOAL: Find every string copied into an HTTP JSON (or HTML/JSON hybrid) response body by /home/me/Documents/projects/ui2api/src/hub/** and /home/me/Documents/projects/ui2api/src/plugin/** that LEAKS INTERNAL MECHANISM.

SCOPE: /home/me/Documents/projects/ui2api/src/hub/*.ts and /home/me/Documents/projects/ui2api/src/plugin/*.ts. Do NOT read/report src/prompt/driver.ts or src/capabilities/*.ts.

HIGH-PRIORITY TARGETS (check these first):
- src/hub/api.ts: JSON/HTML writers at lines 123-124, the `PUT /api/packages` publish path, and any error body
- src/hub/module-gate.ts (`validatePublishedModule` refusal verdicts: empty module, json-without-actions, schema-invalid action-map, no-export JS text)
- src/hub/server.ts routing + response construction, and the bind host / `UI2API_HUB_BIND` related messages
- src/hub/mirror.ts, src/hub/store.ts (registry repo / URL / cache details in errors)
- src/plugin/context.ts, src/plugin/wigolo-context.ts (engine, token, loopback vs remote, WIGOLO_* auth gate messages, daemon base/port)
- src/plugin/*.ts serving paths and any `String(e)` / `e.message` passthrough

WHAT COUNTS AS A MECHANISM LEAK: text exposing file paths, home dirs, OS user names, vault/session layout, cookies/localStorage, warm pool, stealth/headful posture, CDP/chrome-daemon details, bearer tokens or token NAMES being echoed, loopback/remote trust internals, or internal non-streaming answer mechanics.

WHAT IS LEGITIMATE: protocol-level, actionable messages (bad JSON, unknown package, missing field, unauthorized, publish refused with a named verdict, cache miss 404).

SUGGESTED SWEEP (ripgrep): `sendJson`, `writeHead`, `res.end`, `JSON.stringify`, `message:`, `reason:`, `String(e)`, `e.message`, `new Error(`, `throw new`, and template literals containing `${`. Also catch any bare string written with a non-JSON content type where the string IS the whole body.

FOR EACH FINDING report exactly:
1. exact `file:line`
2. the exact string or template literal, verbatim (preserve punctuation, backticks, `${}` holes)
3. provenance: origin of the interpolated value (function/variable + file:line), or `literal`
4. HTTP method + path + status the body is served on (or `internal module-gate verdict surfaced by PUT /api/packages`)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale

Mark anything you cannot fully trace as `unverified`.

OUTPUT FORMAT: compact Markdown list, worst-first, then `TOTAL <n> mechanism-leaking response bodies in src/hub/** + src/plugin/**` and `WORST: file:line - one-line why`. If zero, say so explicitly.
