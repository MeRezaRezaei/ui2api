You are probing a LIVE service for an OpenAI-compatibility audit. Repo: /home/me/Documents/projects/ui2api. Live daemon at http://127.0.0.1:9797 (headful Chrome pool, 22 chat models, duckduckgo + copilot warm).

CHILD LEVEL: L2. You own ONE narrow thing: live HTTP measurement of the /v1 OpenAI surface. You MUST NOT modify any file (no src/**, no test/**, no data/). You may write scratch files ONLY under /tmp. Do NOT commit, do NOT git add, do NOT restart services, do NOT run deploy.sh, do NOT launch a browser of your own.

EVERY command must be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>`. A live LLM round trip can take 60-90s, so use generous per-call timeouts (e.g. `timeout -k 5 150 curl ...`). Exit 124 is a NAMED result to report, not a retry loop. Do not run the full test suite.

Use model `duckduckgo` (warm, anonymous, fastest) unless a call fails, then try `copilot`. Reuse a shell for cookie-free curl.

MEASURE, with the exact curl command and the raw response for each:

1. NON-STREAM vs STREAM PARITY. POST /v1/chat/completions with {"model":"duckduckgo","messages":[{"role":"user","content":"Reply with exactly: PARITY-OK"}]}. Then the same with "stream":true. Dump BOTH full responses. Compare field-by-field: id, object, created, model, choices[].index, message.role, message.content, finish_reason, usage{prompt_tokens,completion_tokens,total_tokens}, system_fingerprint. Report EXACTLY which fields are present/absent in each, and whether usage is real or zero/estimated.

2. SILENTLY IGNORED PARAMETERS. Send each of these as a NON-stream call and record whether the response CHANGES in any observable way vs a baseline call with the same prompt:
   - "temperature":0.1 and "temperature":1.9 (two calls, same prompt)
   - "max_tokens":5 (does the answer get truncated?)
   - "stop":["PARITY"] (does it stop early?)
   - "seed":42
   - "top_p":0.1
   - "n":2
   Also send a nonsense param "totally_fake_param":true — does the server 400 on unknown params or ignore them? That tells us whether the surface is strict or loose.
   For each: state VERIFIED-IGNORED / VERIFIED-HONOURED / COULD-NOT-DISTINGUISH, with the evidence. Note explicitly: an ignored param that does not error is a deception risk.

3. ERROR ENVELOPE CONFORMANCE. Capture the raw body + HTTP status of each of these:
   - POST /v1/chat/completions with no body
   - with {"messages":[]} (no model)
   - with {"model":"does-not-exist","messages":[{"role":"user","content":"hi"}]}
   - with an UNKNOWN endpoint: POST /v1/embeddings {"input":"hi"}, POST /v1/audio/transcriptions, POST /v1/images/generations, GET /v1/does-not-exist, GET /v1/assistants, GET /v1/files, POST /v1/responses
   For each, print the exact JSON body. The question to answer definitively: does an error body have the OpenAI shape `{"error":{"message":...,"type":...,"param":...,"code":...}}`? If the keys are missing or named differently, list precisely which of message/type/param/code are absent. This decides whether off-the-shelf OpenAI client libraries (openai-python, langchain) can parse errors at all.

4. GET /v1/models shape. Report: total model count; whether each entry carries `context_length`/`max_tokens`/context window (it appears NOT to — confirm), and list the non-standard keys actually present (streaming, streamingMode, tools, toolCallShape, status, provenance, verified, requiresRealBrowser, loginRequired). Also test whether `/v1/models/gemini` (singular) and `/v1/models?` work, and GET /v1/models with the `ui2api/` prefix — i.e. can you POST model:"ui2api/duckduckgo"? Verify that prefixed model id actually completes a chat.

5. STREAM FORMAT. Dump the raw SSE bytes of a streaming call (curl -N, and also `xxd | head -40` of the first chunk to see exact framing). Report: exact `data:` line content, whether `data: [DONE]` is sent, whether chunks carry incremental deltas or one big replay then empties, whether usage arrives in a final chunk with stream_options, and whether the SSE has any `event:` lines. This determines whether a client shows real token-by-token typing or one burst.

6. AUTH/PARAM: does POST /v1/chat/completions accept and use "user", "metadata", "response_format", "tools", "tool_choice", "stream_options", "parallel_tool_calls"? For each, send it and record whether you get a 400 (rejected — good, honest) or a 200 with the same output as baseline (silently ignored — deception risk). For "tools" specifically, define one trivial function tool in OpenAI format and see what comes back.

RETURN a precise markdown report. For EVERY claim include the literal curl command used and the relevant raw response excerpt. Where a measurement was ambiguous, say "COULD-NOT-DISTINGUISH" and explain. Never invent a response. Be exhaustive on the field lists; that is the deliverable.
