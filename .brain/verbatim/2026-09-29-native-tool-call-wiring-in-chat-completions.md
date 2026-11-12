Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`.

## FILE OWNERSHIP
You own `src/prompt/openai.ts` and you may create `test/native-tool-call-wire.test.ts`. You may also add a dependency in `package.json` IF needed — but see the openai-SDK question below. No other file.

## THE OPERATOR'S GOAL, verbatim
*"lets make it real we can have a real open ai compatible that hosts real ai requests behind the scene this is just a matter of wireing and also open sse the lib that omni route uses for this job seems to make the wrok more smooth"*

## WHAT ALREADY EXISTS (do not rebuild it)
- `src/prompt/soft-tools.ts` — the SOFT prompt-driven path. `buildToolInstruction` / `parseToolCall` / `stripToolCall`. Labelled `executed:false`, `soft:true`, `mechanism:"soft-prompt"`. **Measured cooperation 0-for-1** — the model ignored the instruction. Wired at `openai.ts` and `http.ts`.
- `src/capabilities/kimi.ts` — the NATIVE path, `KimiToolReadback` + `normalizeToolReadback`. Verified selectors: `div.toolcall-container.toolcall-web_search`, `span.toolcall-title-name-text` → `Search（10 results）` (**FULLWIDTH parens**), `a.pua-ref-cite-tag[href]` → real citation URLs, `.ref-action`, `localStorage.selectSearch`. The fabrication gate forces `citations:[]` when nothing fired. **This is the real thing — it is what you must wire.**
- `/v1/models` already reports `tools: "soft" | "native" | "none"` via `modelToolSupport()`.

## YOUR TASK
1. **Wire NATIVE tool calls into `/v1/chat/completions`.** After a successful `driver.ask()` on a site that has native read-back, obtain the tool evidence and, when `observed:true`, emit a real `tool_calls` entry — arguments built ONLY from `evidence.resultCount` + `evidence.citations` + `toolTitle`. When `observed:false`, emit NOTHING and return the answer normally. **Never synthesise a tool call from the soft parser and label it native.** The two mechanisms must be distinguishable in the response.
2. **Make the two mechanisms visible and honest in the response.** A consumer must be able to tell a native (site actually invoked its tool, with real citations) from a soft (prompt-driven approximation) without reading ui2api docs. Propose and implement the vocabulary — a field, not a doc.
3. **Flip `NATIVE_TOOL_CALL_SUPPORTED` only if the native path is genuinely reachable from this handler.** If it is, flip it and prove it; if it is not, leave it false and say why. Do not flip a constant to satisfy a test.
4. **THE OPENAI SDK QUESTION — investigate and recommend, do NOT just add it.** The operator believes a library (as used by OmniRoute) would make SSE handling smoother. Check whether `openai` is already a dependency, whether the box has it available offline (`ls /usr/share/kibana/node_modules/openai`, `find / -maxdepth 6 -name openai -type d -path '*node_modules*'`), and whether adding a network dependency to a repo that installs with `npm ci` is safe here. **The honest question is whether an SDK would be used by the CONSUMER (client-side) rather than by this server (which serves plain JSON/SSE).** Answer that, and if the SDK belongs in a test or a consumer example rather than in `src/`, say so and implement it there instead. Do not add a dependency you cannot justify.

## WRITE `test/native-tool-call-wire.test.ts`
- a native-observed read-back produces a `tool_calls` entry whose arguments are traceable to the evidence, with `finish_reason:"tool_calls"`;
- an unobserved read-back produces NO tool_calls and a normal answer;
- a native call is distinguishable from a soft call in the response;
- the soft path still fails closed (a non-compliant model yields no call);
- anti-vacuity: it FAILS if the native emission is removed, and if the `observed:false` guard is removed. Show both reds, and assert each mutation is LOAD-BEARING (the mutated text actually changed).

## RULES
- Never fabricate a tool call, a citation, or a result. `observed:false` means no call.
- `npm run typecheck` must stay at 0. Do not run the full suite. No browser.
- READ-ONLY on the vault.

## REPORT BACK
- Lead with: can a consumer now get a REAL, evidence-backed tool call from a site, yes or no.
- The response vocabulary you implemented for native vs soft.
- Your verdict on the OpenAI SDK: server, consumer-side test, example, or none — with evidence.
- Whether NATIVE_TOOL_CALL_SUPPORTED was flipped, and why.
- Both mutation reds.
- Real counts.
