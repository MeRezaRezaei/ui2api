READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. You are LEVEL L2 (child of an orchestrator): do EXACTLY the narrow task below, do not re-plan, do not widen scope, do not spawn further subagents, do not edit anything.

STRICTLY FORBIDDEN: edit/commit/build/typecheck/run tests/start services/launch a browser. Reading files and running bounded ripgrep ONLY. EVERY command must be `timeout -k 5 <secs> <cmd>` (use 60 for grep).

FILE YOU OWN: src/cli.ts only. Also allowed to read (read-only, for tracing) src/prompt/http.ts to determine whether a cli.ts string is ever serialized into an HTTP body — but do NOT report any string defined in http.ts, openai.ts, driver.ts, capabilities/**, runtime/**, hub/**, plugin/**.

GOAL: find every string defined IN src/cli.ts that ALSO ends up as an HTTP JSON response body and LEAKS INTERNAL MECHANISM.
MECHANISM LEAK = file paths, home dirs, OS user names, vault/session layout, cookies/localStorage, warm pool, stealth/headful posture, CDP/chrome-daemon details, DOM selectors, internal validator names, internal answer mechanics, capture provenance.
LEGITIMATE = protocol-level actionable messages.

CRITICAL FILTER: the vast majority of cli.ts error text is pure stderr CLI output and must NOT be reported. Only report a string if you can trace that it is ALSO returned as an HTTP response body. If you cannot prove the HTTP path, report it as `CLI-only - not an HTTP body` or mark `unverified` — do not claim an HTTP leak you cannot trace.

For each finding report exactly:
1. exact file:line
2. exact string/template literal verbatim
3. provenance (function/variable + file:line) or `literal`
4. reaches HTTP body? method+path+status (or `CLI-only - not an HTTP body`, or `unverified`)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale
End with `TOTAL <n> mechanism-leaking response bodies` and `WORST: file:line - why`.
