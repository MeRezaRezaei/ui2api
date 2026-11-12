You are at LEVEL L2 (narrow, read-only). You OWES: the exact wire requirements the official `openai` npm SDK's client imposes on an SSE response, extracted by READING the installed package source. You MUST NOT: install anything, edit any file in /home/me/Documents/projects, or spawn subagents. Wrap every command in a timeout: `timeout -k 5 <secs> <cmd>`.

The `openai` npm SDK (client library) is installed READ-ONLY at `/opt/OmniRoute/node_modules/openai`. Another copy is at `/usr/share/kibana/node_modules/openai`.

A local server (NOT yours to change) emits SSE for POST /v1/chat/completions with these exact bytes:
- HTTP headers: `Content-Type: text/event-stream`, `Cache-Control: no-cache`, `Connection: keep-alive`, `X-Accel-Buffering: no`
- First frame: `data: {"id":"...","object":"chat.completion.chunk","created":123,"model":"kimi","choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}\n\n`
- Content frames: `data: {..."choices":[{"index":0,"delta":{"content":"8 chars"},"finish_reason":null}]}\n\n`
- A tool-call frame: `data: {..."choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"call_x","type":"function","function":{"name":"kimi_web_search","arguments":"{\"result_count\":10}"}}]},"finish_reason":null}]}\n\n`
- Terminator frame: `data: {..."choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n`
- Then `data: [DONE]\n\n` and the response ends.

Your job — find and QUOTE the actual source code that proves each of the following, with file path and line numbers:
1. How does the SDK split SSE events? Find the Stream/decoder code (look under `src/streaming.ts`, `src/_shims`, or the bundled `index.mjs` — grep for `[DONE]`, `event:`, `data:`, `TextDecoderStream`, `SSEDecoder`, `Stream.fromSSEResponse`). Quote the exact splitting logic and state: does it require a trailing blank line between events? does it handle `\n\n` and `\r\n\r\n`? does it ignore a `data:` prefix exactly, or anything else?
2. What does it do on the literal `[DONE]` sentinel — quote the check.
3. Does it require any specific event `event:` field name, or is the default `message` fine when no `event:` line is present?
4. What shape must each chunk's JSON have? Find the zod schema / `createChatCompletionStream` / `ChatCompletionStream` class. Specifically: is `object:"chat.completion.chunk"` parsed or validated? Is `choices[].delta.tool_calls[].index` required? Is `finish_reason` required on the final chunk or optional? Is anything about a MISSING field tolerated?
5. Does the SDK require HTTP 200 and `content-type: text/event-stream` before it will parse? Quote the check.
6. Does the SDK's stream accumulate and EMIT a final object with `choices[0].message.tool_calls` assembled from the `delta.tool_calls` fragments? Find that assembly code and quote it — I need to know whether a consumer of the SDK ends up seeing a `tool_calls` array on the message.
7. Does the SDK tolerate a frame whose JSON has EXTRA unknown top-level keys (e.g. a custom `ui2api` key) and EXTRA unknown keys inside `choices[0]` (e.g. a custom `ui2api` key)? Find the zod schema's strictness (`.strict()` vs default passthrough) and quote it.
8. Does the SDK tolerate `arguments` being a JSON STRING (as OpenAI does) vs an object?

Useful commands (all read-only, all bounded):
- `timeout -k 5 30 grep -rn "DONE" /opt/OmniRoute/node_modules/openai/ | head -30`
- `timeout -k 5 30 ls /opt/OmniRoute/node_modules/openai/`
- `timeout -k 5 60 grep -rn "fromSSEResponse\|SSEDecoder\|\[DONE\]" /opt/OmniRoute/node_modules/openai/index.mjs | head -30`
- `timeout -k 5 30 node -e "console.log(require('/opt/OmniRoute/node_modules/openai/package.json').version)"`

Report in under 500 words: the SDK version, then answers 1-8 each with a QUOTED code snippet and a file:line. If a claim cannot be found in the source, say "NOT FOUND" rather than guessing. Your last paragraph must state plainly: which of the 8 requirements are RISKS for a hand-rolled server like the one above, and which are already satisfied.
