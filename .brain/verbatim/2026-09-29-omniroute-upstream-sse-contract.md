You are operating at LEVEL L2. You owe ONE narrow thing: an evidence-backed extraction of the OpenAI-compatible SSE contract that the OmniRoute gateway at /opt/OmniRoute requires from an UPSTREAM server. You must NOT re-plan, MUST NOT widen scope, MUST NOT modify ANY file anywhere (read-only investigation). You may NOT spawn further subagents.

CONTEXT: /home/me/Documents/projects/ui2api is a service that serves an OpenAI-compatible API at http://127.0.0.1:9797 (`GET /v1/models`, `POST /v1/chat/completions`, SSE when `stream:true`). The operator wants to wire it as an upstream provider into OmniRoute. We must know EXACTLY what wire format OmniRoute's upstream-consumer code requires, so we can assert our server emits it.

READ THESE (they are the source of truth):
- /opt/OmniRoute/open-sse/handlers/sseParser.ts  (hand-rolled SSE parser)
- /opt/OmniRoute/open-sse/handlers/sseParser/geminiResponse.ts
- /opt/OmniRoute/open-sse/translator/response/  (all files — especially any openai* response parser)
- /opt/OmniRoute/open-sse/translator/formats.ts
- /opt/OmniRoute/open-sse/translator/index.ts and registry.ts
- /opt/OmniRoute/open-sse/handlers/chatCore/ and handlers/chatCore.ts
- Any file in /opt/OmniRoute/open-sse that contains the literal string "[DONE]"
- /opt/OmniRoute/open-sse/executors/default/ (the default OpenAI-format upstream executor — how it POSTs and how it reads the response)

USE ONLY: `grep -rn`, `rg`, `sed -n`, `cat`, `ls`, `node -e`. Every bash command MUST be wrapped in a real timeout, e.g. `timeout -k 5 60 grep -rn '...' /path`. No unbounded commands. Do NOT run the full test suite. Do NOT start or restart any service. Do NOT run any build.

DELIVER a single structured report with these sections, each claim carrying `path:line` evidence and the actual code snippet you read:

1. SSE FRAMING — exactly what terminates a stream, exactly how each line must be formatted. Quote the code that splits lines and detects the terminator. Is blank-line separation required? Is `data: ` prefix with a space required? What happens on a frame with no space, or with `event:` lines? Is `data: [DONE]` mandatory, or does an EOF-without-DONE also terminate? (This is the single most important question — answer it definitively with the code.)
2. CHUNK SHAPE — the exact JSON fields the OpenAI response parser reads off each chunk. Which fields are REQUIRED for it to yield content (e.g. `choices[0].delta.content`, `choices[0].message.content`, `object`, `id`, `model`, `choices[0].finish_reason`, `usage`)? Which are tolerated-if-absent? Quote the actual property accesses.
3. NON-STREAM SHAPE — the exact JSON the parser requires from a non-streaming upstream response body.
4. ERROR SHAPE — what an upstream `{"error": ...}` body must look like to be surfaced rather than turned into a generic 502.
5. TOOL CALLS — how upstream tool_calls are read and accumulated (delta.tool_calls index/id/function.name/function.arguments framing), and whether finish_reason values like "tool_calls" are required.
6. REQUEST SIDE — what fields OmniRoute SENDS upstream in the body (model, messages, stream, tools, tool_choice, max_tokens, temperature, etc.) and any header it requires (e.g. Authorization).
7. VERDICT — a compact bullet list titled "REQUIREMENTS OUR UPSTREAM MUST SATISFY", each a single checkable sentence.

Be exact and terse. Quote code, do not paraphrase loosely. If something is genuinely ambiguous in the code, say "AMBIGUOUS" and show both readings. Do not invent behavior that is not in the code.
