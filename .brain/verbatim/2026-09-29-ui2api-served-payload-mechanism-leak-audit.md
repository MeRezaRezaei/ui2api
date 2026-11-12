READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. You are LEVEL L2 (child of an orchestrator): do EXACTLY the narrow task below, do not re-plan, do not widen scope, do not spawn further subagents, do not edit anything.

STRICTLY FORBIDDEN: edit/commit/build/typecheck/run tests/start services/launch a browser. Reading files and running bounded ripgrep ONLY. EVERY command must be `timeout -k 5 <secs> <cmd>` (use 60 for grep).

FILES YOU OWN (read these, and ONLY these):
- src/generator/generate.ts
- src/generator/acp-template.ts
- src/generator/skill-template.ts
- src/generator/lang-php.ts

DO NOT READ: src/prompt/http.ts, src/prompt/openai.ts, src/prompt/driver.ts, src/capabilities/**, src/runtime/**, src/hub/**, src/plugin/**, src/cli.ts, src/registry/**, src/profile/**, src/mapper/**, src/analyzer/**, src/prompt/*.ts.

GOAL: find every internally derived string that ends up in a SERVED PAYLOAD (HTTP JSON body, or generated artifact the client then serves) and LEAKS INTERNAL MECHANISM.
MECHANISM LEAK = file paths, home dirs, OS user names, vault/session data-dir layout, cookies/localStorage, browser/CDP/chrome-daemon details, DOM selectors, warm pool, headful/stealth posture, internal env-knob names beyond the documented public surface, internal package ids/layout, secrets.
LEGITIMATE = protocol-level actionable messages.

Special attention: any error/reason string that gets embedded into a generated MCP/ACP/PHP client, into /registry, or into a response payload. Also any env knob name emitted into generated code (e.g. UI2API_*, UI2API_ACCOUNT, UI2API_DATA_DIR) and any hardcoded path/port.

For each finding report exactly:
1. exact file:line
2. exact string/template literal verbatim
3. provenance (function/variable + file:line) or `literal`
4. reaches served payload? where (HTTP method+path+status, or generated artifact + which file) - or `CLI-only - not an HTTP body`
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale
End with `TOTAL <n> mechanism-leaking response bodies` and `WORST: file:line - why`.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
