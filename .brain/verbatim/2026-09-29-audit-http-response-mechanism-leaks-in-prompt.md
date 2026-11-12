READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. You are LEVEL L2 (child of an orchestrator): do EXACTLY the narrow task below, do not re-plan, do not widen scope, do not spawn further subagents, do not edit anything.

STRICTLY FORBIDDEN: edit/commit/build/typecheck/run tests/start services/launch a browser. Reading files and running bounded ripgrep ONLY. EVERY command must be `timeout -k 5 <secs> <cmd>` (use 60 for grep).

FILES YOU OWN (read these, and ONLY these):
- src/prompt/pool.ts
- src/prompt/registry.ts
- src/prompt/smoke.ts
- src/prompt/posture.ts
- src/prompt/capability-dispatch.ts
- src/prompt/soft-tools.ts

DO NOT READ (other auditors / out of scope): src/prompt/http.ts, src/prompt/openai.ts, src/prompt/driver.ts, src/capabilities/**, src/runtime/**, src/hub/**, src/plugin/**, src/cli.ts, src/registry/**, src/generator/**, src/profile/**, src/mapper/**, src/analyzer/**.

GOAL: find every internally derived string copied into an HTTP JSON response body that LEAKS INTERNAL MECHANISM.
MECHANISM LEAK = browser/DOM selectors, file paths, home dirs, OS user names, vault/session layout, cookies/localStorage, warm pool, stealth/headful posture, CDP/chrome-daemon details, internal answer mechanics, capture/provenance internals.
LEGITIMATE = protocol-level actionable messages (unknown site, bad request, unauthorized, timeout semantics a client can act on).

For each candidate: trace which HTTP route/method/status actually serves it (you may need to grep src/prompt/http.ts for the route and where the value is passed, but DO NOT report anything defined in http.ts itself, and DO NOT read driver.ts/capabilities/runtime). If you cannot prove it reaches an HTTP body, mark `CLI-only - not an HTTP body` or `unverified`.

Special attention:
- pool.ts: pool cap / waiter timeout / reaper interval error text
- registry.ts: defaultChatSurface() and the status strings served on GET /registry and GET /sites (verified / unverified-candidate / dormant / dead-end) - these are INTERNAL PROVENANCE markers, judge them
- smoke.ts: smoke-path resolution errors (UI2API_REGISTRY_URL)
- posture.ts: headful / headlessDegraded posture text

OUTPUT exactly, compact Markdown list worst-first per finding:
1. exact file:line
2. exact string/template literal verbatim
3. provenance (function/variable + file:line) or `literal`
4. reaches HTTP body? which method+path+status (or `CLI-only - not an HTTP body`)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale
End with: `TOTAL <n> mechanism-leaking response bodies` and `WORST: file:line - why`. Be exhaustive but do not report duplicates.
