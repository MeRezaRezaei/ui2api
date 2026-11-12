READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. You are LEVEL L2 (child of an orchestrator): do EXACTLY the narrow task below, do not re-plan, do not widen scope, do not spawn further subagents, do not edit anything.

STRICTLY FORBIDDEN: edit/commit/build/typecheck/run tests/start services/launch a browser. Reading files and running bounded ripgrep ONLY. EVERY command must be `timeout -k 5 <secs> <cmd>` (use 60 for grep).

FILES YOU OWN (read these, and ONLY these):
- src/registry/install.ts
- src/registry/package.ts
- src/registry/safe-segment.ts

DO NOT READ: src/prompt/http.ts, src/prompt/openai.ts, src/prompt/driver.ts, src/capabilities/**, src/runtime/**, src/hub/**, src/plugin/**, src/cli.ts, src/generator/**, src/profile/**, src/mapper/**, src/analyzer/**, src/prompt/*.ts (other auditor).

GOAL: find every internally derived string that ends up in an HTTP or CLI response body and LEAKS INTERNAL MECHANISM.
MECHANISM LEAK = file paths, home dirs, OS user names, vault/session layout, internal gate/validator names, internal package layout, cookies/localStorage, capture provenance, internal function/validator names (e.g. validManifestCapability, validatePackagedProfileShape, snapshotHasAuth), secrets-ish internals.
LEGITIMATE = protocol-level actionable messages.

Special attention — the GOAL 65 write-gate refusals in install.ts: corrupt JSON parse refusals, validManifestCapability refusals, validatePackagedProfileShape refusals, profile id mismatch refusal. For EACH, state explicitly whether it reaches an HTTP response body (and which method+path+status) or is CLI-only. Trace by grepping src/registry/ and src/prompt/http.ts (grep only, do not report http.ts's own strings) for where the thrown Error's message is caught and serialized.

For each finding report exactly:
1. exact file:line
2. exact string/template literal verbatim
3. provenance (function/variable + file:line) or `literal`
4. reaches HTTP body? method+path+status (or `CLI-only - not an HTTP body`)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale
End with `TOTAL <n> mechanism-leaking response bodies` and `WORST: file:line - why`.
