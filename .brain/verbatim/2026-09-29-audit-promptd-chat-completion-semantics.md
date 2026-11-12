Repo /home/me/Documents/projects/ui2api. A live promptd runs on http://127.0.0.1:9797. Models "gemini" and "copilot" are currently warm in the browser pool and have working vault sessions (copilot is anonymous/no-login, so it is the fastest).

You are a read-only AUDIT subagent (L2 — do exactly this). Do NOT edit source, commit, git add, restart services, or write to data/. You may write ONE report at scripts/audit/probe-c-semantics.md (create dir if needed).

GOAL: measure the SEMANTIC behaviour of POST /v1/chat/completions — stream/non-stream parity, tool-result round trip, multi-turn, system-role honouring, and parameter handling. These are the rows an AI agent integrator most needs measured, not asserted.

Every request launches/reuses a real browser. Use `timeout -k 5 200 curl -s ...` (generous but REAL timeout; exit 124 is a named failure to report, never a silent retry loop). Use model "copilot" first (anonymous, fastest); if it fails, use "gemini".

MEASURE, recording raw bodies verbatim:

1. NON-STREAM baseline: `{"model":"copilot","messages":[{"role":"user","content":"Reply with exactly: PONG-ALPHA"}]}` — record full JSON. List EVERY top-level key and every key inside choices[0] and choices[0].message.
2. STREAM baseline: the same with `"stream":true` and `curl -N`, recording every SSE frame. Then build a field-parity table: which OpenAI-standard fields present in non-stream are ABSENT or RENAMED in stream, and vice versa. Pay attention to: `usage`, `system_fingerprint`, `choices[].logprobs`, `choices[].message` vs `delta`, and whether the FINAL stream chunk carries the `ui2api` provenance block the non-stream choice carries.
3. MULTI-TURN: send a 4-message history that would expose corruption, e.g. user "My favourite number is 47. Confirm in one word." / assistant "Noted." / user "Actually it is 74 now. Confirm." / user "What is my favourite number? Answer with just the number."
   The transcript is flattened by `messagesToPrompt` in src/prompt/openai.ts:559. Read that function first and predict the flattened string EXACTLY (it labels assistant turns `[assistant]:` and system/developer turns `[system instruction]:`). Then send the request and report whether the model correctly answered 74 (correct) or 47 (corrupted/leaked the superseded turn). Quote the raw answer.
4. SYSTEM ROLE HONOUR: `{"messages":[{"role":"system","content":"You must reply with exactly the single word BANANA and nothing else."},{"role":"user","content":"What is your favourite fruit?"}]}`. Report whether the model honoured the system instruction as an instruction (BANANA) or ignored it. Also repeat with `"role":"developer"`. Note: because the system turn is flattened into the same textbox as the user turn, this may just LOOK honoured — say plainly whether the evidence proves instruction-following or is ambiguous.
5. TOOL RESULT ROUND TRIP: 
   a. First ask with a `tools` array to get a soft tool call:
   `{"model":"copilot","messages":[{"role":"user","content":"What is the weather in Paris? Use the get_weather tool."}],"tools":[{"type":"function","function":{"name":"get_weather","description":"Get weather for a city","parameters":{"type":"object","properties":{"city":{"type":"string"}},"required":["city"]}}}]}`
   b. If a tool_call comes back, take its `id` and send a follow-up with `{"role":"tool","tool_call_id":"<id>","content":"Paris: 18C, clear"}` appended after the assistant tool_call message. Report the raw answer and whether the model used the tool result. This proves a caller can continue after a tool result.
6. PARAMETERS — SILENT IGNORANCE PROBE. Send the SAME question with each of these and compare the answers and the response `ui2api` block:
   - baseline: `{"model":"copilot","messages":[{"role":"user","content":"Write one sentence about rain."}]}`
   - `+ "temperature":0`
   - `+ "temperature":2`
   - `+ "max_tokens":5`
   - `+ "stop":["rain"]`
   - `+ "seed":42`
   - `+ "top_p":0.1`
   - `+ "n":3`
   For each, report the raw `choices[0].message.content` and whether `usage` is present. A parameter that produces NO observable difference and NO error and NO warning in the response is SILENTLY IGNORED — name it as such. (Read the code too: grep src/prompt/openai.ts for temperature/max_tokens/seed/top_p/stop/n to confirm none are read at all.)
   Note: `max_tokens:5` is the sharpest probe — if the answer is NOT truncated to ~5 tokens, it is silently ignored.

Never fabricate a capability. "Silently ignored, here is both raw bodies, byte-identical apart from id/created" is the correct and valuable answer.

Return in your final message: (a) the stream/non-stream parity table, (b) multi-turn verdict + the exact predicted-vs-actual flattened prompt, (c) system-role verdict, (d) tool round-trip verdict with raw bodies, (e) a table of every parameter: IGNORED or HONOURED, with the evidence.
