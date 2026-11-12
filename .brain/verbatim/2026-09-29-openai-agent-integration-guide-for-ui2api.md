You are writing ONE new documentation file: /home/me/Documents/projects/ui2api/docs/AGENT_INTEGRATION.md

You own that file ONLY. Do NOT modify any other file. Do NOT run git add/commit. Do NOT write to data/. Do NOT restart services. Do NOT run the full test suite.

## Context
Repo: ui2api — turns AI chat websites into an OpenAI-compatible API driven by the user's real logged-in browser session. The relevant code is /home/me/Documents/projects/ui2api/src/prompt/openai.ts (the /v1 surface), wired in /home/me/Documents/projects/ui2api/src/prompt/http.ts (the daemon), with profiles in src/profile/profile.ts. READ these files before writing. Do not guess.

The audience: an agent developer integrating an OpenAI client, who knows NOTHING about ui2api. Keep it short and practical (aim 120-200 lines).

## VERIFIED FACTS (measured from the code — use these; do not invent others)
- Endpoints: `GET /v1/models` and `POST /v1/chat/completions`. Everything else under /v1 404s with a named `not_found` error. Bind is 127.0.0.1. The one env var: `UI2API_PROMPTD_TOKEN` — if unset the daemon is localhost-only; if set, callers send `Authorization: Bearer <token>`. Default port 9797 (`UI2API_PROMPTD_PORT`).
- `model` may be `"kimi"`, `"ui2api/kimi"`, or `"ui2api-kimi"` — all resolve to the site id. An unknown model is 404 with `error.code === "unknown_model"`.
- Request extras beyond the OpenAI schema: `new_chat` (boolean) and `account` (string).
- CRITICAL DEFAULT: `new_chat` DEFAULTS TO TRUE. Every standards-compliant request starts a fresh chat, because the whole `messages` array is flattened into ONE prompt; the site's own history is a second, invisible source of truth. A caller who wants site-side continuity must send `new_chat:false`. Explain this clearly — it is the single most surprising behaviour of the surface.
- Role flattening: the messages array is flattened into one prompt string. `system`/`developer` are prefixed `[system instruction]:`, `assistant` becomes `[assistant]:`, `tool`/`function` becomes `[tool result (tool_call_id: …)]:`, `user` text goes unlabelled. `role:"system"` is a TYPED CONVENTION ONLY — it has no enforcement and no precedence over later user turns.
- Streaming: `stream:true` returns `text/event-stream`. The answer is COMPLETE before the first chunk is written (the driver reads the site's rendered answer when it stops growing), so chunks are a REPLAY of a finished answer in 8-character slices. Token timings are cosmetic. `/v1/models` advertises this on every entry as `streamingMode: "replay"`.
- Tool calling: `/v1/models` gives each entry `tools` ∈ {native, soft, none}, plus `toolMechanisms[]` and `toolCallProvenanceField`. A `tools` array in the REQUEST is honoured on `soft` sites (rendered into the prompt, reply parsed back; `executed:false`, nothing ran) and IGNORED on `none` sites. `native` means THE SITE ran its own tool and the arguments are read back off the page; today the ONLY site with a measured native reader is `kimi` (`NATIVE_TOOL_READERS` in src/prompt/openai.ts — verify it yourself). A returned call carries `choices[0].ui2api.toolCall` = `{mechanism: "native"|"soft-prompt", executed, site, tool, evidence, suppressedSoft}`. `mechanism:"soft-prompt"` means the caller must run the function. A native invocation outranks and SUPPRESSES a soft one (`suppressedSoft:true`).
- Tool-call wire shape: `message.tool_calls[] = {id, type:"function", function:{name, arguments}}` with `finish_reason:"tool_calls"`. `tool_calls` is present ONLY when a call was really produced — there is never an empty array and never a synthesised one.
- Restriction walls (paywall/plan limit/login): NOT an empty success. `finish_reason:"content_filter"`, `message.refusal` is a named string, and `ui2api.restrictions[]` names the hits. On the stream path it is a single chunk with `delta.refusal` then `[DONE]`.
- Images/files: content parts that are not `text`/`input_text` (image_url, input_image, file, …) are REFUSED with HTTP 400 `error.code === "unsupported_content_part"`, naming the kinds. Never silently dropped.
- Embeddings: absent by design — `/v1/embeddings` is a 404.
- There is NO `usage` field on any /v1 response. Do not claim one. (An OpenAI client that reads `usage.prompt_tokens` gets undefined — say so.)

## THE CLASS-D LIST (state these as constraints the caller must code around)
1. Streaming is REPLAY, not incremental — the answer is finished before byte one.
2. There is no `usage` — and there never should be a fabricated one: we cannot see the site's real token accounting. Callers must not budget/compare on token counts.
3. `role:"system"` is a typed convention with no precedence.
4. Images and files are refused with a named 400 (they are reachable on the separate `/capability/<site>` routes, not on /v1).
5. Embeddings are absent by design.

## WHAT TO DO WHEN A CALL RETURNS NO ANSWER
Enumerate the real, named failure classes with their exact wire identity, derived from src/prompt/openai.ts + src/prompt/driver.ts:
- 400 `unsupported_content_part` (named kinds in the message)
- 400 empty messages (no `error.code` on this one — say so honestly, or better: just describe the class)
- 404 `unknown_model` / 404 `not_found` (any other /v1 path)
- 502 `ui2api_driver_error` — the driver threw. Enumerate the driver's own named throws, quoting their message prefixes: the stale-echo guard ("no fresh answer appeared on <site> within …"), the prompt-echo guard ("answer-echo on <site>"), and the no-answer throw ("no answer appeared on <site> within …", which mentions sign-in or a consent wall). The empty-with-restriction case is the 200 content_filter path, not a throw.
Explain that these are honest failures: the daemon never fabricates an answer.

## THE THING THEY MUST NEVER ASSUME
A returned answer does NOT mean the model understood the question as you meant it. The site may have answered about something else — the site's own on-page history is a second source of truth, the selectors can match the wrong region, and a `doneReason` of anything but a clean stop is surfaced rather than hidden. Phrase this as the last section, plainly.

## Also include
- Base URL + the one env var, copy-pasteable official `openai` client example in TypeScript using `new OpenAI({baseURL, apiKey})`, one non-streaming call and one streaming call, and one tool-calling call.
- How to discover the truth at runtime: `GET /v1/models` (`capabilitiesVersion`, and per-entry `status` ∈ verified/unverified-candidate/builtin/dormant/dead-end, `provenance` builtin|packaged, `requiresRealBrowser`, `verified`). Tell them to read the model list rather than assume.
- Verify every claim against the source files before writing it. NEVER fabricate a capability. If a claim in this brief conflicts with the code, the CODE WINS — omit the claim and note the discrepancy in a short "Known gaps" section at the end (currently: the missing `usage` field, and the two 400 error paths that carry no `error.code`).

Write the file, then reply with a 15-line summary: the section headings you used and the exact class-D list you wrote.
