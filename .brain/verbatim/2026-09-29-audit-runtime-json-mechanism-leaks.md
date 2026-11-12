READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, commit, build, typecheck, run tests, start services, or launch a browser. Every command must be bounded with `timeout -k 5 <secs> <cmd>` (use e.g. 60 for grep).

GOAL: Find every string copied into an HTTP JSON response body by /home/me/Documents/projects/ui2api/src/runtime/** that LEAKS INTERNAL MECHANISM, and trace how it reaches a response.

SCOPE: all of /home/me/Documents/projects/ui2api/src/runtime/*.ts. Do NOT read/report src/prompt/driver.ts or src/capabilities/*.ts.

HIGH-PRIORITY TARGETS (named explicitly - check these first):
- src/runtime/requirements.ts (the `ui2api requirements` / doctor per-package verdicts: OS-level checks, chrome exec ladder, capture age, vault paths, user names)
- src/runtime/session-store.ts (vault layout, account resolution, slug collision messages, snapshot paths)
- src/runtime/browser.ts + src/runtime/chrome-daemon.ts + src/runtime/chrome-owner.ts (CDP port, chrome daemon state, chrome owner user, profile paths, ProcessSingleton)
- src/runtime/capability-probe.ts + src/runtime/posture (restriction markers, fingerprints, headful/headless-degraded posture)
- src/runtime/file-attach.ts (ATTACH_ROOTS / ATTACH_MAX_BYTES gate messages, file paths)
- src/runtime/ssrf.ts (any internal origin/allowlist detail in an error)

WHAT COUNTS AS A MECHANISM LEAK: text exposing selectors, file paths, home dirs, OS user names, vault layout, cookies/localStorage replay, warm pool, stealth/headful posture, CDP/chrome-daemon details, or internal answer mechanics.

WHAT IS LEGITIMATE: protocol-level, actionable messages.

SUGGESTED SWEEP (ripgrep): `message:`, `reason:`, `error:`, `String(e)`, `e.message`, `new Error(`, `throw new`, `code:`, `verdict`, `skipped-no-auth`, `slug-collision`, and any exported function that RETURNS an object literal shaped like `{ ok: false, reason/message/error }` or a structured report that http.ts later serves as a response body. Also flag exported functions returning `loginGatedResult(...)` / any `*Result(...)` shaped payload whose strings look internal.

IMPORTANT: for each finding, say clearly whether the string is (a) served directly as a response body, or (b) returned by a runtime function and served by src/prompt/http.ts (name the importer line if you can find it with ripgrep).

FOR EACH FINDING report exactly:
1. exact `file:line`
2. the exact string or template literal, verbatim
3. provenance: the origin of the interpolated value (function/variable + file:line), or `literal`
4. whether it is a direct response body or a returned field consumed by http.ts (with the consumer's file:line)
5. classification: MECHANISM LEAK or LEGITIMATE
6. one-line rationale

Mark anything untraceable as `unverified`.

OUTPUT FORMAT: compact Markdown list, worst-first, then `TOTAL <n> mechanism-leaking response bodies in src/runtime/**` and `WORST: file:line - one-line why`. If zero, say so explicitly.
