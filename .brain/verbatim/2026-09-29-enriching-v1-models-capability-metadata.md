Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not run `deploy.sh`, do not restart services, do not write to `data/`.

## FILE OWNERSHIP
You own `src/prompt/openai.ts` and you may create `test/model-capability-truth.test.ts`. No other file. Do NOT create `src/prompt/soft-tools.ts` — another agent owns it; I will wire that in separately.

## PART 1 — the operator's ask: make the models discoverable with their CAPABILITIES
Verbatim intent: *"i also need to see the models it return as a provider so the other things using it can know the models and capabilities."*

Today `GET /v1/models` returns 22 entries with only `id` and `object: "model"`. A consumer therefore **cannot tell that a model supports streaming, or has tools, or is honestly blocked** — it can only discover that by making a request and failing. That is the same class of defect this whole session has been about: a surface that withholds the information the caller needs.

Enrich `/v1/models` so each entry carries real, DERIVED capability metadata:
- `streaming` — whether the model actually streams (derive from the code/registry, not a guess);
- `tools` — the tool-calling support level, and be precise about the KIND: `"native"` (the site has its own tool UI we drive), `"soft"` (prompt-driven fallback), or `"none"`. **Never claim native for a model where it is not** — overstating capability is worse than omitting it;
- `context_window` — ONLY if the repo genuinely knows it. **If it does not, omit the field rather than inventing a number.** A fabricated context window is a lie a consumer will size requests against.
- `owned_by` / `status` — the honest provenance/status the registry already tracks (verified vs unverified-candidate).

Everything must be derived from what the code/registry actually knows. **No hardcoded per-model capability table** — that is a snapshot that rots, and this repo has been repeatedly burned by exactly that.

## PART 2 — the gap you must NOT reintroduce
A previous round found that `/v1/models` advertised 22 models while `/v1/chat/completions` could not serve some of them. A consumer materialises one provider per advertised model, so **an advertised-but-unservable model is the worst state this system can be in.** The registry gate claims they agree — make sure your metadata does not make it worse, and keep the agreement checkable.

## PART 3 — wire the soft-tool layer's SHAPE (I do the wiring)
Another agent is building `src/prompt/soft-tools.ts` exporting roughly:
`buildToolInstruction(tools) -> string`, `parseToolCall(raw, tools) -> ParsedToolCall | null`, `stripToolCall(raw) -> {content, parsed}`.
Do NOT import it (it may not exist yet and would break the build). Instead, define in `openai.ts` the **response shape** a tool call must take when you surface one, and make sure `/v1/models` `tools` metadata uses a vocabulary consistent with it. Report the exact shape you expect so I can wire it.

## WRITE `test/model-capability-truth.test.ts`
- every id in `/v1/models` matches the registry's driveable chat set — bidirectional, **with no hardcoded direction** (a pin that hardcodes one world-state is a snapshot, not a contract; that mistake has been made and fixed twice in this repo);
- every entry carries the capability fields, and `tools` is one of the allowed values;
- **no invented numbers**: assert that if `context_window` is present it is not a round placeholder, and that the capability metadata is derived rather than a literal table;
- anti-vacuity: FAILS if the capability fields are removed, and if a model advertises `tools:"native"` without a real native path. Show the reds.

## RULES
- READ-ONLY on the vault and `/opt/ui2api`. No browser. `npm run typecheck` stays at 0. Do not run the full suite.
- Never claim a capability you cannot demonstrate.

## REPORT BACK
- Lead with: what a consumer can now learn from `/v1/models` that it could not before.
- The exact enriched shape, with a real example entry.
- How each field is DERIVED (file:line), and which you deliberately omitted and why.
- The tool-shape you expect, for my wiring.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- Real counts.
