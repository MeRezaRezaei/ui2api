Repo: /home/me/Documents/projects/ui2api. READ-ONLY audit (do NOT edit any file, do NOT commit, do NOT run the test suite, do NOT start services).

CONTEXT: This project turns AI chat websites into an OpenAI-compatible API. A browser + session vault + DOM selectors is the mechanism. The product requirement is that a CONSUMER (an AI agent using /v1/chat/completions) must never learn the mechanism. We are hunting "abstraction leaks": anything in a consumer-facing response that forces the consumer to know a browser is involved.

YOUR SCOPE: the /v1 (OpenAI-compatible) surface ONLY — src/prompt/http.ts, src/prompt/driver.ts, and any module they use for the /v1/chat/completions, /v1/models, /sse streaming path. Ignore /prompt, /capability, /accounts, /requirements and the hub/registry (other auditors own those).

TASK — find and report, each with exact `file:line`, the exact leaking string/field, and why it leaks:
1. Every place an internal error message can reach an HTTP response body. There is a redaction at http.ts ~1286 and ~1309 ("internal error"). Enumerate every OTHER catch/throw path on /v1 that formats an error into a response WITHOUT going through that redaction. For each: what raw internal text could a consumer see?
2. Grep the consumer-facing shape builders for these fields and report what they contain: streamingMode, requiresRealBrowser, provenance, status, loginRequired, toolCallShape, tools, and the `verified` object (which is known to contain a `via` field with prose). Quote the literal prose strings that appear in responses.
3. Timing/shape asymmetry: find where a restriction wall (paid/login limit wall) returns a DIFFERENT status code, or a different doneReason, or an empty-but-ok shape, compared to a real answer. A consumer having to branch on that is a leak. Report the exact branch.
4. The SSE streaming path: quote how streaming events are emitted and whether any event field reveals that output is replayed after the fact rather than streamed incrementally.

METHOD: read the code, do not guess. Use grep/read. You may run bounded read-only commands (`timeout -k 5 30 grep ...`) but MUST NOT run npm test, npm run build, or launch the daemon.

OUTPUT: a ranked list, worst first, each item: `file:line` — exact leaking text — the leak in one sentence — the honest fix. Mark anything you could not confirm as `unverified`. Be exhaustive on item 1 (error paths) especially.
