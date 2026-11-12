READ-ONLY audit. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, create, or delete any file. Do NOT mutate git state. Do NOT start/stop any daemon or browser. Do NOT touch data/ or the session vault. Every shell command must be bounded with `timeout -k 5 <secs> <cmd>`.

You are auditing the OpenAI-compatible consumer surface of the ui2api promptd daemon for an "abstraction leak" goal (GOAL 161). An abstraction leak is where an internal implementation detail escapes to a consumer-facing HTTP response body.

SCOPE — the `/v1` and `/registry` surfaces in src/prompt/http.ts, plus the modules they call:
- `GET /v1/models`
- `POST /v1/chat/completions` (including the `stream: true` SSE path)
- `GET /registry`
and these sibling modules (read-only): src/prompt/openai.ts, src/prompt/registry.ts, src/prompt/verification-class.ts, src/prompt/driver.ts (only the answer/verification parts), src/prompt/posture.ts.

Answer these questions with EXACT quotes from source (file:line) for each:

1. DIRECTION OF MODEL SERVICEABILITY. `/v1/models` lists models. Find the predicate that decides whether a package appears there and whether `POST /v1/chat/completions` will serve it. Report the exact function/expression and file:line. Then determine: does the SAME predicate decide both directions (so a model listed in `/v1/models` is always servable, and a servable model is always listed), or is the check duplicated/asymmetric in two places? Quote both places if duplicated. This matters because the parked gate asserts "both directions identify a servable model without hardcoding direction".

2. TOOL CALLING HONESTY. In the `/v1/chat/completions` response builder, when the model did not emit tool calls: report the EXACT value of `tool_calls` in the JSON (is it `null`, omitted, or `[]`?) and the EXACT value of `finish_reason` (is it `"stop"`, `"tool_calls"`, or something else?) in that case. Quote the lines. Confirm whether a tool call is ever FABRICATED (a non-null tool_calls array synthesized when the page produced no real tool invocation) — if yes, quote it; if no, say so and name the guard that prevents it.

3. INTERNAL-LEAK SCAN on all three surfaces. Does any response body or SSE chunk on these paths include: a DOM/Playwright selector, a browser-backend name (playwright, chromium, CDP, Xvfb, wigolo, chrome), a cookie or token name, a filesystem path (vault/snapshot/data dir), a raw Node exception or stack fragment, or an internal class/module name? Quote each with file:line and name the internal-detail class. Include the `stream: true` SSE writer path and any error body emitted mid-stream.

4. TRUTHFULNESS OF `doneReason` / verification-class strings surfaced to consumers: list the exact allowed `doneReason` values and the exact verification-class strings that can appear in a `/v1/chat/completions` response, with file:line. Flag any value whose name promises something the code cannot guarantee.

RETURN (plain text, no files written):
Four numbered sections matching the four questions above. Every claim must carry a `file:line` and a verbatim quote from the source. If you cannot find something, say explicitly "not found in source" rather than guessing. Precision matters more than volume: a wrong quote is worse than a missing one.
