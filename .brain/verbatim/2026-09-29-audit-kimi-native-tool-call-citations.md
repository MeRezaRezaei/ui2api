Repo /home/me/Documents/projects/ui2api. A live promptd runs on http://127.0.0.1:9797 (kimi is one of its 22 chat models, and is the ONE site with a measured native tool-call reader).

You are a read-only AUDIT subagent (L2 — do exactly this). Do NOT edit source, commit, git add, restart services, or write to data/. You may write ONE report at scripts/audit/probe-b-kimi-native-tools.md (create dir if needed).

GOAL: verify, end to end and with real evidence, that the NATIVE tool-call path on /v1/chat/completions actually returns a real tool_call with REAL citations for kimi.

Method — the ONLY way to make kimi run its own web search is through the site's own UI toggle, so use the capability route to ENABLE it, then call /v1:
1. Read `src/capabilities/kimi.ts` to learn the exact capability name and payload for enabling web search (grep for web_search and the toggle). Also check the kimi package manifest at `capabilities/kimi/manifest.json`.
2. Enable it via `timeout -k 5 180 curl -s -X POST http://127.0.0.1:9797/capability/kimi -H 'content-type: application/json' -d '{...}'` with the exact capability + args you found. Record the raw response. This WILL launch/use a real browser and can take a while — use a generous but real timeout (180s) and report a timeout as a NAMED failure, do not silently retry in a loop.
3. Then make a real /v1/chat/completions call against kimi asking something that requires a fresh web search, e.g.:
   `timeout -k 5 240 curl -s -X POST http://127.0.0.1:9797/v1/chat/completions -H 'content-type: application/json' -d '{"model":"kimi","messages":[{"role":"user","content":"Search the web for the current weather in Tokyo and tell me the temperature, citing your sources."}]}'`
   Use a NON-STREAM call first. Record the FULL raw JSON response verbatim.
4. Then repeat the SAME request with `"stream":true` and `curl -N`, recording every SSE frame verbatim.
5. Report specifically:
   - Does `choices[0].message.tool_calls` appear? Is `finish_reason` exactly "tool_calls"?
   - What is `choices[0].ui2api.toolCall.mechanism` — "native" or "soft-prompt"? Is `executed` true?
   - What are the ACTUAL `citations` URLs in the tool call arguments? Are they real external URLs or empty?
   - What is `ui2api.nativeTool` (attempted/observed/reason)?
   - Did you have to enable the toggle first for a native call to appear, or did the plain /v1 request produce one? This distinction is the single most important finding — be precise.
6. If the native call does NOT appear, that is a VALID and important finding: report honestly what DID come back, including the `ui2api.nativeTool.reason` string.
7. PARITY: compare the non-stream and stream responses field by field for this same request. Note any field present in one and absent in the other.

Never fabricate. "The native call did not come back, here is the raw body" is the correct answer if that is what happened.

Return in your final message: the raw non-stream JSON, the raw SSE frames, the stream/non-stream field-parity diff, and a clear verdict on whether a real native tool_call with real citations comes back.
