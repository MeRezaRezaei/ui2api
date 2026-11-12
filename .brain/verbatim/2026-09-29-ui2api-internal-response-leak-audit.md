READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, commit, build, typecheck, run tests, start services, or launch a browser. Every command must be bounded with `timeout -k 5 <secs> <cmd>` (use e.g. 60 for grep).

GOAL: Sweep the REST of /home/me/Documents/projects/ui2api/src/ for every internally derived string copied into an HTTP JSON response body that LEAKS INTERNAL MECHANISM.

SCOPE: every .ts file under /home/me/Documents/projects/ui2api/src/ EXCEPT:
- src/prompt/http.ts (owned by another auditor)
- src/prompt/openai.ts (owned by another auditor)
- src/prompt/driver.ts (EXPLICITLY OUT OF SCOPE - do not read, do not report)
- src/capabilities/*.ts (EXPLICITLY OUT OF SCOPE - do not read, do not report)
- src/runtime/** (owned by another auditor)
- src/hub/** and src/plugin/** (owned by another auditor)

That means you own, among others: src/cli.ts, src/generator/**, src/registry/**, src/mapper/**, src/analyzer/**, src/profile/**, and src/prompt/registry.ts / pool.ts / smoke.ts / posture.ts.

KEY THINGS TO CHECK:
- src/prompt/pool.ts: pool cap / waiter timeout / reaper interval errors surfaced to a client
- src/prompt/registry.ts: `defaultChatSurface()` and any status string served on GET /registry or GET /sites (e.g. `verified` / `unverified-candidate` / `dormant` / `dead-end` and their provenance)
- src/prompt/smoke.ts: smoke-path resolution errors (UI2API_REGISTRY_URL)
- src/prompt/posture.ts: headful / headlessDegraded posture text
- src/registry/install.ts: the GOAL 65 write-gate refusals (corrupt JSON, `validManifestCapability`, `validatePackagedProfileShape`, id mismatch) - report only the ones that reach an HTTP/CLI-served body, and say which
- src/registry/package.ts, src/registry/*.ts: any path/package id echoing
- src/generator/**: any error that ends up in a served payload
- src/profile/profile.ts: `UI2API_AI_SITE` override errors, restriction marker text
- src/cli.ts: only errors that are ALSO returned as an HTTP body (not pure stderr CLI text) - if in doubt, mark `unverified`

SUGGESTED SWEEP (ripgrep, bounded): `sendJson`, `writeHead`, `res.end`, `JSON.stringify`, `message:`, `reason:`, `String(e)`, `e.message`, `new Error(`, `throw new`, `code:`, `${`.

WHAT COUNTS AS A MECHANISM LEAK: browser/DOM selectors, file paths, home dirs, OS user names, vault/session layout, cookies/localStorage, warm pool, stealth/headful posture, CDP/chrome-daemon details, internal answer mechanics.
WHAT IS LEGITIMATE: protocol-level actionable messages.

FOR EACH FINDING report exactly:
1. exact `file:line`
2. exact string or template literal, verbatim
3. provenance: origin of interpolated value (function/variable + file:line), or `literal`
4. whether it reaches an HTTP response body, and on which method+path+status (or `CLI-only - not an HTTP body` if that's the case)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale

Mark anything untraceable as `unverified`.

OUTPUT FORMAT: compact Markdown list, worst-first, then `TOTAL <n> mechanism-leaking response bodies in the remaining src/**` and `WORST: file:line - one-line why`. If zero, say so explicitly.
