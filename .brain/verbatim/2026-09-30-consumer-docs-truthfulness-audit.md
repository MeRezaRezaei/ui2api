READ-ONLY audit. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, create, or delete any file (including the docs — you are reporting findings, not applying them). Do NOT mutate git state. Do NOT start/stop any daemon or browser. Do NOT touch data/ or the session vault. Every shell command must be bounded with `timeout -k 5 <secs> <cmd>`.

You are auditing CONSUMER-FACING DOCUMENTATION for false or over-promising claims, as part of an "abstraction leak" goal (GOAL 161). The docs must describe: closed behavior, what is promised, what is refused, and what is never exposed.

SCOPE — read these in full:
- README.md
- docs/ONBOARDING.md
And cross-check every claim they make about these surfaces against the actual code in src/prompt/http.ts (routes: `/prompt`, `/capability/<site>`, `/capabilities`, `/registry`, `/v1/models`, `/v1/chat/completions`, `/status`, `/requirements`, `/health`), src/prompt/openai.ts, src/prompt/registry.ts, src/prompt/verification-class.ts, src/prompt/driver.ts, src/runtime/session-store.ts.

REPORT, for each of these categories:
A. FALSE CLAIMS — a statement in the docs that the code contradicts. Quote the doc sentence verbatim with file:line, then quote the contradicting code with file:line, then state which is right.
B. OVER-PROMISES — a statement that implies a guarantee the code cannot keep (e.g. "always returns", "never fails", "fully anonymous", "no data is stored", "works offline", guarantees about model answers, claims that an internal detail is safe). Quote the doc sentence with file:line, name the code path that can break the promise with file:line.
C. MISSING TRUTHFUL CONTRACT — behaviour the code actually has that the docs never state: refusals a consumer will hit (unknown site, unknown capability, unknown account, bearer token missing/invalid, wrong `account` for a host), the honest failure shapes (`ok:false` with a named reason, `loginGated:true`), and the closed guarantees the code DOES keep (never fabricated answers or tool calls, unknown site id is a 400 not an SSRF, bearer-token posture when unset, readback freshness, restriction-marker reporting). For each, quote the code with file:line and say which doc file should gain the sentence (README.md or docs/ONBOARDING.md) and where.
D. SECRET-LEAK RISK IN DOCS — any example, sample payload, curl snippet, path, or log line in the two docs that shows or invites exposing a cookie, token, vault path, snapshot path, prompt, answer, or DOM selector. Quote it with file:line.

Pay particular attention to:
- claims about `/v1/chat/completions` `tool_calls` / `finish_reason` behaviour;
- claims about `/v1/models` vs what `/v1/chat/completions` will actually serve;
- claims about the account selector / multi-account;
- claims about session storage and about what is never sent anywhere;
- any doc that promises an answer even when the site blocked or the session expired;
- any doc that prints a token, cookie, or real filesystem path of the session vault.

RETURN (plain text, no files written):
Sections A, B, C, D as above. Every claim must carry doc file:line and code file:line. Do not paraphrase a quote — copy it. If a category has no findings, say "none found" explicitly. Do not suggest wording rewrites beyond one short suggested sentence per missing-contract item; the parent agent writes the prose.
