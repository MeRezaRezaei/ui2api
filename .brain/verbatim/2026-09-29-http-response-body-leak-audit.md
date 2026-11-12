READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. You are LEVEL L2 (child of an orchestrator): do EXACTLY the narrow task below, do not re-plan, do not widen scope, do not spawn further subagents, do not edit anything.

STRICTLY FORBIDDEN: edit/commit/build/typecheck/run tests/start services/launch a browser. Reading files and running bounded ripgrep ONLY. EVERY command must be `timeout -k 5 <secs> <cmd>` (use 60 for grep).

FILES YOU OWN (read these, and ONLY these):
- src/profile/profile.ts
- src/mapper/build.ts
- src/mapper/agent.ts
- src/mapper/llm.ts
- src/analyzer/explore.ts
- src/analyzer/instrument.ts
- src/schema.ts
- src/types.ts

DO NOT READ: src/prompt/http.ts, src/prompt/openai.ts, src/prompt/driver.ts, src/capabilities/**, src/runtime/**, src/hub/**, src/plugin/**, src/cli.ts, src/registry/**, src/generator/**, src/prompt/*.ts.

GOAL: find every internally derived string that ends up in an HTTP JSON response body or a served payload and LEAKS INTERNAL MECHANISM.
MECHANISM LEAK = browser/DOM selectors, file paths, home dirs, OS user names, vault/session layout, cookies/localStorage, warm pool, stealth/headful posture, CDP/chrome-daemon details, internal answer mechanics, restriction-marker / tier-picker internals, internal validator names.
LEGITIMATE = protocol-level actionable messages.

Special attention:
- src/profile/profile.ts: the UI2API_AI_SITE override errors, the profile shape / capability-block validation refusals (which name internal validator names and field paths), restrictionMarkers / tierSelectors / picker / abilityToggles text, id-mismatch refusals. For EACH, state whether it reaches an HTTP response body (which method+path+status, e.g. GET /capabilities, POST /capability/<site>, GET /registry) or is CLI-only.
- src/mapper/*, src/analyzer/*: any error text that could be surfaced to a client.
Trace callers by bounded grep across src/ (excluding the excluded files) - grep only, do not report strings defined in the excluded files.

For each finding report exactly:
1. exact file:line
2. exact string/template literal verbatim
3. provenance (function/variable + file:line) or `literal`
4. reaches HTTP body? method+path+status (or `CLI-only - not an HTTP body`, or `unverified`)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale
End with `TOTAL <n> mechanism-leaking response bodies` and `WORST: file:line - why`.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
