Repo: /home/me/Documents/projects/ui2api. SPEED IS THE PRIORITY — the operator is out of time. NESTING: spawn subagents freely (depth <= 5). Do NOT commit, do NOT run `git add`, do not run `deploy.sh`, do not write to `data/`, do not restart services.

## FILE OWNERSHIP
You own NO existing source file. You may create `test/openai-full-contract-truth.test.ts` and reports under `scripts/audit/`.

## THE OPERATOR'S GOAL
"connect other ai agents to these sites without anything ever know how the behind the scene works". The surface already works with the real `openai` SDK (proven: models.list, create, stream). What an integrating agent needs NEXT is a **contract it can code against**, and proof the contract holds.

## BUILD THE CONTRACT GATE
`test/openai-full-contract-truth.test.ts` must be HERMETIC (no network, no browser) so it runs on CI, and must assert the CONTRACT rather than a snapshot:

1. **Every OpenAI-required field is present and correctly typed** on both the streaming and non-streaming paths: `id`, `object`, `created`, `model`, `choices[].index`, `choices[].message.role`, `choices[].message.content`, `choices[].finish_reason`, `usage` (must be an OBJECT, never null/absent). A client parsing this must not crash.
2. **Error envelope conformance** on every error path: `error.{message,type,param,code}` — so an off-the-shelf OpenAI client can parse it without special-casing.
3. **SSE well-formedness**: every frame is `data: {json}`, the stream terminates with `data: [DONE]`, and a tool-call stream ends with `finish_reason:"tool_calls"` and `content:null`.
4. **The class-D boundaries are ADVERTISED, not hidden**: `/v1/models` must carry `streamingMode:"replay"` on every entry so a consumer is never misled about incrementality, and a `tools` value in {native,soft,none}. A consumer integrating against this MUST be told replay is replay.
5. **Anti-vacuity** — the most important part. The gate must FAIL when:
   - `usage` is removed from the payload;
   - `streamingMode` is removed from a model entry;
   - the `data: [DONE]` terminator is removed;
   - the error envelope loses `code` or `type`.
   Show each red, and assert each mutation is LOAD-BEARING (the mutated text actually changed).
6. **Anti-fabrication**: assert that a `tool_calls` entry is ONLY ever emitted when a parsed call exists — never an empty or synthesised one. `tools:"native"` must be claimed by exactly the sites with a real read-back path, derived from the code, never a literal list.

## ALSO: write the consumer integration guide
`docs/AGENT_INTEGRATION.md` — short, written for an agent developer who knows nothing about ui2api:
- the base URL and the one env var they set;
- a copy-pasteable example using the official `openai` client;
- what works today (chat, streaming-as-replay, system/developer role, multi-turn, tool calling on `native` sites);
- **the class-D list, stated as constraints the caller must code around**: streaming is replay not incremental, `usage` is an ESTIMATE of our text not the site's tokens, `role:"system"` is a typed convention with no precedence, images/files are refused with a named 400, embeddings are absent by design;
- what to do when a call returns no answer (the honest per-site failure classes);
- the one thing they must never assume: that a returned answer means the model understood the question as they meant it, because the site may have answered about something else.

## RULES
- Never fabricate a capability in the guide. Everything must match the code or a measurement.
- `npx tsc --noEmit` clean. Do not run the full suite.

## REPORT BACK — SHORT
- Gate: real `tests`/`pass`/`fail` + each mutation red (5 bullets max).
- The guide's class-D list, so I can see it is honest.
- Anything contradicting this brief.
