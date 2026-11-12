Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not run `deploy.sh`, do not restart services, do not write to `data/`.

## FILE OWNERSHIP
You own the NEW file `src/prompt/soft-tools.ts` and you may create `test/soft-tool-calling.test.ts`. Do NOT modify any existing file — another agent is editing `src/prompt/openai.ts` and I will do the wiring. Export a clean, documented function contract I can wire.

## THE OPERATOR'S APPROACH, verbatim
*"the most simple way is to make tool calls by chat calls first since the output is important it only needs some prompt to return only the tool call."*

So: **soft / prompt-driven tool calling.** When a request carries OpenAI-style `tools`, we ask the model — via the normal chat path, through the real site UI — to reply with a single strict JSON object naming the function and arguments, parse it, and return it as a proper `tool_calls` array. The model's own text is then hidden from the caller, because the caller expects a tool call, not prose.

**This is explicitly a fallback, not the real thing.** Be honest in the code and the docs about what it is:
- the model has NOT actually executed the function — the caller must do that and send the result back as a `role:"tool"` message;
- it costs a turn and depends on the model complying with the format;
- it can be defeated by a model that ignores the instruction.
Never let it look more capable than it is. A caller that believes a tool ran when it did not is worse than no tool support.

## YOUR FUNCTION CONTRACT (export this; I will wire it)
```ts
// 1. Build the instruction block to append to the outgoing messages when tools are requested.
export function buildToolInstruction(tools: ToolSpec[]): string
// 2. Parse a model reply into a tool call, or null when the model did not comply.
export function parseToolCall(raw: string, tools: ToolSpec[]): ParsedToolCall | null
// 3. The user-visible content to keep (or "" when a tool call was parsed out).
export function stripToolCall(raw: string): { content: string; parsed: boolean }
```
Plus whatever types you need. `parseToolCall` MUST validate that the named function is one the caller actually offered — a model inventing a function name must be rejected, not passed through.

## HARD REQUIREMENTS
1. **The JSON must be fenced** and parsed defensively: models wrap JSON in ```json fences, add prose around it, or emit trailing commas. Parse the fenced block, then a bare object, and tolerate trailing commas. A parse failure is `null`, never a crash.
2. **Never let a partial parse pass.** If arguments are not an object, reject.
3. **Never leak the instruction to the user.** `stripToolCall` must remove the JSON envelope from the visible content so the caller does not see the scaffolding.
4. **Be honest in the type names** — this is a *soft* tool call. If you name it `ToolCall` with no qualifier, the next reader will assume the function ran.
5. Include the standard OpenAI `tool_call_id` so the caller's follow-up `role:"tool"` message can be matched.

## WRITE `test/soft-tool-calling.test.ts` — this is the real deliverable, make it thorough
- instruction building: correct JSON schema emitted; empty/absent tools produces no instruction
- parsing: bare object; ```json fenced; object embedded in prose; trailing commas; wrong function name REJECTED; arguments not an object REJECTED; garbage REJECTED (returns null, no throw)
- stripping: content after a tool call is clean; content with NO tool call is returned untouched
- **anti-vacuity**: FAILS if the fenced-block parser is removed, if the function-name validation is removed, and if stripping stops stripping. Show all three reds.
- **honesty test**: assert the parsed result cannot be mistaken for an executed call — it must carry a flag/field saying the function has NOT run.

## RULES
- `npm run typecheck` stays at 0. Do not edit a tsconfig. Do not run the full suite.
- Do not fabricate a result. If the model does not comply, that is `null`.

## REPORT BACK
- Lead with: how reliable is this in practice, and what is the failure mode when the model ignores the instruction.
- The exact exported contract.
- Every case your parser handles, with the malformed inputs you tried.
- All three mutation reds.
- An explicit statement of what this must NOT be used for.
- Real counts.
