Repo: /home/me/Documents/projects/ui2api. READ-ONLY audit. Do NOT edit, do NOT commit, do NOT run npm test/build, do NOT start services.

CONTEXT: src/prompt/openai.ts:573 is the ONLY error-return path on the OpenAI-compatible surface, and it does NOT redact: it sends `e.message` verbatim in the response body:
  sendJson(res, 502, { error: { message: msg, type: "server_error", code: "ui2api_driver_error", param: null } })
Anything the driver throws therefore reaches an external AI agent verbatim. A confirmed live example: "no composer found on copilot (https://copilot.microsoft.com) — the site UI may have changed. Tune copilot in src/profile/profile.ts or ship a JSON override (--profile FILE). Page title: Microsoft Copilot, url: https://copilot.microsoft.com/"

YOUR TASK: build the EXHAUSTIVE vocabulary of internal text that can reach that body, because we are writing a test that forbids it.

1. Enumerate every `throw new Error(...)` and every thrown string/rejection reason in src/prompt/driver.ts, src/prompt/pool.ts, src/prompt/openai.ts, and src/runtime/browser.ts. For each, quote the literal message template and the file:line, and classify it as:
   (a) LEAKS MECHANISM — names a browser, a DOM selector, a page/URL, a filesystem path, a port, a CDP/Playwright internal, a profile/CLI tuning knob, a repo source path, a session/vault/cookie concept, or an internal gate name
   (b) CLEAN — a generic user-facing failure a normal API could also return (e.g. "upstream rate limited")
2. Pay special attention to: selector text appearing in messages, Playwright error passthrough (e.g. "Target page, context or browser has been closed", "Timeout ... exceeded"), pool/waiter errors, and any message that embeds `this.profile.id`, a URL, or a page title.
3. Identify which of these are actually REACHABLE on the /v1 path today (traced call graph from openai.ts's try block) vs unreachable.
4. Also report: does anything in the driver throw an error whose message embeds a raw Playwright exception object string (which would dump selector strings and call logs)?

METHOD: read the code. Bounded greps only (`timeout -k 5 30 grep -rn ...`). Do not run the app or tests.

OUTPUT: a table — file:line | literal message template | class (a)/(b) | reachable-from-/v1? | why. Then a short list of the DISTINCT FORBIDDEN TOKENS a test should ban (exact substrings that must never appear in a /v1 response body).
