Repo: /home/me/Documents/projects/ui2api. THE OPERATOR'S GOAL, verbatim: *"this is the goal. finding out how we can use those ai sites full feuture by maping to a open ai compatible so we can connect other ai agents to thoses sites wihtout anything ever know how the beind the sence works"*

"Full feature" is the operative word. The consumer is another AI AGENT. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`. You own NO existing file; write reports under `scripts/audit/`.

## YOUR JOB: the definitive feature matrix, so we know exactly what to BUILD
Measure `/v1/models` and `/v1/chat/completions` on the live service at `http://127.0.0.1:9797`, and read the code. For EACH OpenAI feature: **status (works / partially / missing / impossible-here)**, `file:line`, the exact request shape, and one line on what it would take.

1. `/v1/models` — present, 22 models, enriched. Is anything a client library needs still missing?
2. `chat.completions` — present. **Stream vs non-stream PARITY**: do both return the same fields? A client that behaves differently per mode is a bug waiting to happen.
3. **Tool/function calling** — native path live for kimi (`tools:"native"`, 21 sites `soft`). Verify the native path end to end on a real kimi request, and report whether a real tool_call with real citations comes back.
4. **`role:"tool"` round trip** — now labelled. Trace that a caller can send a tool result and continue.
5. **Multi-turn** — works by prompt flattening. Does a `role:"assistant"` history round-trip without corrupting the transcript?
6. **Vision / image_url content parts** — implemented? `messagesToPrompt` drops non-text parts. Do ANY of the 33 sites support it via real UI (several have file upload)? This is a big feature gap for agents.
7. **`response_format` / JSON mode** — a major agent requirement. If missing, is there an honest prompt-level approximation?
8. **System/developer role** — accepted. Is a system turn actually honoured as an instruction by the site, or silently merged into user text?
9. **Parameters**: `stop`, `temperature`, `max_tokens`, `seed`, `top_p`, `n`. For each: read, or SILENTLY IGNORED? **Silently ignored is a live deception risk** — a consumer tunes them and believes it worked. Report each one.
10. **Embeddings**, **audio** — present? almost certainly absent; say so plainly.
11. **File upload as a message part** — sites have real file-upload UI. Reachable from `/v1`, or only `/capability`?
12. **Error envelope** — conforms to OpenAI's `error:{message,type,param,code}` so off-the-shelf clients parse it?
13. **`GET /v1/models/<id>`** — single-model fetch. Present? Many clients call it.

## CLASSIFY EVERY ROW
- **(A) works today, no caveat**
- **(B) works with a caveat the consumer MUST know**
- **(C) missing** — OpenAI has it, we don't
- **(D) impossible on this architecture** — e.g. true incremental streaming, because the answer is read from rendered text and can only be replayed

**Lead your report with (D) and (C).** (D) is what the abstraction can never honestly promise, and an agent integrating against this needs to know it before it writes code, not after.

## RULES
- Probe the live service where you can; read the code for the rest. Every claim needs `file:line` or a real request.
- Never fabricate a capability. "Missing" is a valid answer.
- `npm run typecheck` stays 0. Do not run the full suite. No browser of your own.

## REPORT BACK
- The A/B/C/D matrix with status + `file:line` + request shape per row.
- (D) first, then the top 5 (C) items by what agents need most, each with what it would take.
- Every SILENTLY IGNORED parameter, named.
- What you could not measure, and why.
