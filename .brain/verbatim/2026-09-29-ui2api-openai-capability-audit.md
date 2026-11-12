Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`.

## THE GOAL, verbatim
*"finding out how we can use those ai sites full feature by mapping to an open ai compatible so we can connect other ai agents to those sites without anything ever know how the behind the scene works."*

"Full feature" is the operative word. The consumer is another AI AGENT, which means it needs the whole OpenAI surface — not just chat. You own NO files. You may create reports under `scripts/audit/`. Do not modify `src/**` or existing tests.

## YOUR JOB: THE FULL FEATURE MAP — what is implemented, what is missing, what cannot be
Build the definitive capability matrix for the OpenAI-compatible surface, by reading the code and probing the live service at `http://127.0.0.1:9797`. For EACH feature below give: **status (works / partially / missing / impossible-here)**, the `file:line` that implements or would implement it, the exact request shape, and a one-line note on what it would take.

The OpenAI surface, in full:
1. `GET /v1/models` — present. Does it carry everything a client library needs to build a provider (ids, context, capabilities)?
2. `POST /v1/chat/completions` — present, streaming works. **Non-stream vs stream parity** — do both return the same fields?
3. **Tool / function calling** — soft layer exists; measured cooperation 0-for-1. Status and honest assessment.
4. **`tool` role messages** — can a caller send a `role:"tool"` result back and continue the conversation? Trace whether the driver would even read it, or drop it. This is the round trip, and without it tool calling is decorative.
5. **Multi-turn / conversation continuity** — does the surface keep history, or is every call a fresh `newChat`? This determines whether an agent can hold a conversation at all.
6. **Vision / images** — `image_url` content parts. Is anything implemented? Do any of the 33 sites support it via the real UI (file upload is a known capability on several)?
7. **`response_format` / JSON mode** — a major agent requirement. Implemented? If not, is there a prompt-level approximation that would work honestly?
8. **System / developer roles** — measured: accepted. Is a system message actually honoured by the site, or silently merged?
9. **Stop sequences, temperature, max_tokens, seed, top_p** — are they read, or silently ignored? **Silently ignored parameters are worse than rejected ones**, because a consumer will tune them and believe it worked. Report each one honestly.
10. **Embeddings** — `/v1/embeddings`? Almost certainly absent; say so and say whether any site could honestly provide it.
11. **Audio / transcription** — same treatment.
12. **File upload as a message part** — the sites have real file-upload UI. Is it reachable from the OpenAI surface, or only from `/capability/<site>`?
13. **Error envelope conformance** — does the error shape match OpenAI's (`error: {message, type, param, code}`), so off-the-shelf client libraries can parse it?
14. **The `/capability/<site>` surface** — the non-chat half of "full feature". How would an OpenAI-only consumer reach it, given the goal says consumers should not need to know it exists? Propose the honest answer.

## THE CRITICAL DISTINCTION
Split your matrix into:
- **(A) works today, no caveat** — a consumer can rely on it;
- **(B) works with a caveat a consumer MUST know** — e.g. streaming is replay, so token timings are cosmetic;
- **(C) missing** — the OpenAI surface has it, we do not;
- **(D) impossible on this architecture** — e.g. true incremental streaming, because the answer is read from rendered text. **Class D is the most valuable output: it tells us what the abstraction can never honestly promise.**

## RULES
- Probe the live service for anything you can; read the code for the rest. Every claim needs `file:line` or a real request.
- Never fabricate a capability. "Missing" is a perfectly good answer.
- `npm run typecheck` stays at 0. Do not run the full suite. No browser of your own.

## REPORT BACK
- The full matrix, in A/B/C/D, with status + `file:line` + request shape per row.
- Lead with **(D)** — what this architecture can never honestly promise — because that is what constrains the goal.
- Then the three highest-value (C) items with what each would take.
- Any parameter that is silently ignored (that is a live deception risk for consumers).
- What you could not measure, and why.
