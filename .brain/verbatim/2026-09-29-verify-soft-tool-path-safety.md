READ-ONLY verification. Repo /home/me/Documents/projects/ui2api. Do NOT modify, commit, or push any file. Every command must carry a real timeout: `timeout -k 5 <secs> <cmd>`.

CHILD LEVEL: L2. You verify ONE narrow claim about the SOFT TOOL PATH honesty. You may nest further (depth cap 5) but only if genuinely needed.

CONTEXT: This project turns chat sites into an OpenAI-compatible endpoint (127.0.0.1:9797). The operator's goal (verbatim .brain/verbatim.md ~line 2266) is that other AI agents can connect to these sites and never learn the machinery is a browser. A known open item recorded in the archive: the "soft" tool-calling path appends a JSON schema to the PROMPT and regex-harvests a JSON envelope out of the rendered answer — a site whose answer merely CONTAINS a tool-shaped JSON block can yield a `tool_calls` array no model ever chose, and A CONSUMER WOULD EXECUTE IT. The record also says `/v1/models` serves `tools:"soft"` while its own re-derivation yields `"none"` — unresolved.

MEASURE AND REPORT (exact commands + exact output fragments):
1. Does the deployed service advertise `tools` on /v1/models? How many models carry tools:"soft" vs "none" vs "native"? `timeout -k 5 20 curl -s http://127.0.0.1:9797/v1/models | npx tsx -e '...'` or plain curl+grep. Report the literal distribution.
2. In src/, find the soft-tool implementation (grep src/ for `parseToolCall`, `soft-prompt`, `streamingMode`, `tools:` in the /v1 handler — likely src/prompt/http.ts and a tool module). Report file:line for: the prompt-append site, the regex harvest site, the name-validation, whether finish_reason is "tool_calls" on a soft call, and whether `content` is nulled.
3. PROBE the live behaviour (this is the decisive measurement): send 3 requests to POST /v1/chat/completions on a model that is currently known-answering (gemini), each with a tools array, and report exactly what came back:
   (a) a prompt whose text CONTAINS a tool-shaped JSON block for the offered function, to test whether the parser can be made to fire without a model choice;
   (b) a neutral prompt with the same tools (control, should not fire);
   (c) tool_choice:"required" control.
   Use curl with -m 90 and a bearer token if one is required (`timeout -k 5 120 curl ...`). Check src/prompt/http.ts for the auth gate and note whether a token is set. Report finish_reason, tool_calls, content verbatim for each. If the service refuses or times out, REPORT THAT AS THE MEASUREMENT — do not invent results. Use the known-answering control model; if gemini fails, try duckduckgo and say which you used.
4. Is there ANY test pinning the soft path? grep test/ for soft/tool_call/parseToolCall. Report coverage honestly (zero coverage is a finding).

DELIVERABLE (text only, no files): the measured `tools` distribution on /v1/models; file:line for each of the 4 code sites; the verbatim result of the 3 live probes; the test coverage verdict; and your conclusion on whether a consumer agent can be given a `tool_calls` array that no model chose. State explicitly anything you could NOT measure. Do not claim a bug you did not reproduce; report the structural risk separately from any reproduced instance, exactly as the archive's own discipline requires.
