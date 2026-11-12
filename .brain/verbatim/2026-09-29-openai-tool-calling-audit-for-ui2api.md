You are doing a CODE TRACE for an OpenAI-compatibility audit of the repo /home/me/Documents/projects/ui2api. The live daemon runs at http://127.0.0.1:9797.

CHILD LEVEL: L2. You own ONE narrow thing: the tool/function-calling layer. You MUST NOT modify any file (no src/**, no test/**, no data/). Scratch files only under /tmp. Do NOT commit, git add, restart services, or run deploy.sh.

EVERY command must be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>`. Do NOT run the full test suite. Do NOT launch a browser of your own (but you MAY curl the live daemon read-only, bounded).

Read these files IN FULL and quote exact line numbers for every claim:
- src/prompt/openai.ts  (the /v1 surface)
- src/prompt/soft-tools.ts (the soft tool layer)
- src/prompt/driver.ts  (what actually gets typed into the site)
- src/prompt/registry.ts (the model/tool registry)
- any test file matching test/*tool*

ANSWER THESE, each with file:line evidence and quoted code:

1. HOW `tools` IS IMPLEMENTED. When a caller sends OpenAI `tools:[{type:"function",function:{name,description,parameters}}]`, what does the code actually DO with it? Does it render the JSON schema into the prompt text sent to the site? Quote the exact rendering function and the exact template string. Give the resulting prompt text shape.

2. HOW A TOOL CALL IS PARSED BACK. How does the code detect that the site's rendered answer contains a tool call? Quote the parser. What exact JSON does it emit in `tool_calls[]`? What are `id`, `type`, `function.name`, `function.arguments`? Is `arguments` a JSON *string* (OpenAI requires a string) or an object? Is there a real `finish_reason:"tool_calls"`?

3. MEASURED COOPERATION 0-for-1. Find where the repo records that sites refuse to cooperate with the soft tool layer (search docs/, CHANGELOG.md, capabilities/*/CAPABILITIES.md, .brain/ for "soft", "tool_call", "cooperation", "0-for-1"). Quote the evidence verbatim. What is the honest, documented reason (model refuses, site strips markdown, schema too big, etc.)?

4. THE ROUND TRIP — THE MOST IMPORTANT QUESTION. When a caller sends a message with `"role":"tool"` (and/or `"role":"function"`, and `"tool_call_id"`) in the `messages[]` array, does the code read it? Trace the EXACT code path: find the loop that maps `messages[]` into the prompt text sent to the site. Does it filter to role==="user" only? Does it concatenate ALL messages into one string? Quote the mapping code with line numbers, and state definitively: is a tool result ever sent back to the site, silently dropped, or merged into a user turn? This is the round trip — without it tool calling is decorative. Be exact.

5. MULTI-TURN CONTINUITY. Trace whether the surface keeps conversation history. Find the `new_chat` handling in openai.ts and in driver.ts. Is there a session/conversation id a caller can pass to continue a thread? Is every request a fresh newChat by default? Quote the default and the flag. Does the daemon keep any per-conversation state across requests (check pool.ts for page reuse, and whether a reused warm page would carry the previous conversation)? Answer: can an AI agent hold a multi-turn conversation through this surface AT ALL, today? If messages[] is concatenated into one prompt, say so and quote it.

6. SYSTEM / DEVELOPER ROLES. How are role:"system" and role:"developer" messages handled? Are they merged into the user text, prefixed, or dropped? Quote the code. Then explain the consequence: the site never receives a real system prompt — what does the site actually see?

7. response_format. Is "response_format" read anywhere? grep it. If absent, report absent.

RETURN a precise markdown report with file:line + quoted code for every answer. Do not speculate beyond the code. If something is absent, say ABSENT and show the grep that proves it.
