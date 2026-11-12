READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, commit, build, typecheck, run tests, start services, or launch a browser. Every command must be bounded with `timeout -k 5 <secs> <cmd>` (use e.g. 60 for grep).

GOAL: Find every string that is copied into an HTTP JSON response body by /home/me/Documents/projects/ui2api/src/prompt/http.ts (and, only if trivially adjacent, its imported helpers), where that string LEAKS INTERNAL MECHANISM.

SCOPE: /home/me/Documents/projects/ui2api/src/prompt/http.ts ONLY. Do NOT read/report src/prompt/driver.ts or src/capabilities/*.ts (explicitly out of scope, covered elsewhere).

WHAT COUNTS AS A MECHANISM LEAK (an error or payload text exposing):
- browser/DOM selectors or driver internals
- file system paths, user home dirs, OS user names
- vault/session storage layout, cookies, localStorage replay
- warm pool, page reuse
- stealth/headful posture, Xvfb/display
- CDP port / chrome daemon details
- internal non-streaming answer mechanics ("no answer appeared", timeouts of internal waits, etc.)

WHAT IS LEGITIMATE: protocol-level, actionable messages (unknown site, missing field, bad JSON, unauthorized, unknown endpoint, capability not found).

SUGGESTED SWEEP (use ripgrep): patterns `sendJson`, `writeHead`, `res.end`, `JSON.stringify`, `message:`, `String(e)`, `e.message`, `new Error(`, template literals with `${`. Also check text/plain bodies that carry a bare string (that counts only if it's the whole body).

KNOWN CASES - DO NOT RE-REPORT: `src/prompt/openai.ts:961-965` (driver error passthrough) and `src/prompt/openai.ts:975-982` (unknown endpoint message). Those are in openai.ts, not your file, but if you find the same pattern in http.ts, DO report it (it is a different file).

FOR EACH FINDING report exactly:
1. exact `file:line`
2. the exact string or template literal, verbatim (preserve punctuation, backticks, `${}` holes)
3. provenance: where the interpolated value actually comes from (name the function/variable and file:line it originates in), or `literal` if hardcoded
4. which HTTP method + path + status code the body is served on
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale

Mark anything you could not fully trace as `unverified`.

OUTPUT FORMAT: a compact Markdown list, worst-first (most severe leak first), then a line `TOTAL <n> mechanism-leaking response bodies in http.ts` and a line `WORST: file:line - one-line why`. If zero, say so explicitly.
