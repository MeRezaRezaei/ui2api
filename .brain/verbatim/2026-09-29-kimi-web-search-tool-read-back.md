Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`. Do not run `deploy.sh`, do not restart services. You MAY use the browser on 127.0.0.1:9222 read-only (open pages, read DOM/localStorage/IndexedDB, close them) — that is what the daemon does and it is not destructive. Do NOT log in, do NOT change account state.

## FILE OWNERSHIP
You own `src/capabilities/kimi.ts` and you may create `test/kimi-native-tool-readback.test.ts`. No other file.

## THE OPERATOR'S GOAL, and the hard constraint
Verbatim intent: *"i want kimi to work for me with tool calling but i dont want do it bad such a way that ban me from kimi — the fact is they have tool calls like search or other things so it must have a way that works the same here too."*

**The constraint is the whole design.** Kimi's tools are real features of its product — a human clicking "Web Search" in the composer. The ban-safe way to use them is to drive **that UI**, exactly as a human would. The ban-UNSAFE way is to synthesise API traffic, forge tool payloads, or replay internals the site never sends — and this project has an absolute doctrine for it: **never fabricate traffic, never synthesize an answer.**

**Good news: the native path already exists and was live-verified.** `src/capabilities/kimi.ts` already drives the real composer toggle: `[data-testid="toolkit-trigger-btn"]` → `button.toolkit-item[role="menuitem"]:has-text("Web Search")` (verified 2026-09-19). Your job is not to build the toggle — it is to answer the question that makes tool calling possible at all:

## THE CENTRAL QUESTION: how do we READ BACK that a tool ran?
We can turn a tool on. We cannot yet observe that it fired, or what it returned. Without read-back, tool calling is a switch with no signal. Investigate by real observation, on a harmless query:

1. With web search ENABLED via the real toggle, send a query that forces a search (e.g. "what is today's date" or a current-events question) and find the **DOM/UI evidence** that a search occurred. Look for: a "Searching the web" / tool indicator, source/citation chips, a results panel, tool-call bubbles, a stop-reason string. Report the exact selectors and text.
2. Compare against search DISABLED for the same query. **The difference is the signal** — anything present in one and absent in the other is a candidate read-back.
3. Check whether the invocation is recorded somewhere structured: IndexedDB (`__name`-mangled code — use STRING evaluate only, named arrows inside `page.evaluate` hang or crash), network responses the page already made, or the conversation payload the site itself would send on reload. **Read only what the page already has; do not forge requests.**
4. Determine whether the site records WHICH tool it used and WHAT it returned, and whether that survives a page reload (IndexedDB was the pattern proven for duckduckgo chat history: 5 citations in IDB).

## DELIVERABLE
Extend `kimi.ts` so `kimi_web_search` (or a new sibling capability) returns **structured evidence of what the tool did** — which tool, whether it fired, and any citations/URLs the site itself rendered — not just `ok:true`. That structured result is what a tool-calling layer will convert into OpenAI `tool_calls` / `role:"tool"` messages.

Hard requirements:
- **Never fabricate.** If the site does not reveal the invocation, say it does not and return an honest `observed:false` with the reason. A truthful "cannot observe" is a success here; an invented citation is the worst possible outcome.
- Must be idempotent and must not leave a toggle flipped.
- Report the exact selectors you verified, with the text you matched.

## WRITE `test/kimi-native-tool-readback.test.ts`
Assert the SHAPE contract (a live browser round trip is not a CI test — never make CI depend on kimi being up):
- the read-back result has a stable, named shape: tool identity, whether it was observed, citations, and a reason when not observed;
- an unobserved invocation is `observed:false` with a NAMED reason and **no fabricated citations** — assert that an empty/unobserved result can never be rendered as a successful search;
- anti-vacuity: it FAILS if the shape fields are removed. Show the red.

## RULES
- Never fabricate traffic or a result. Report what you observed, including "not observable".
- `npm run typecheck` stays at 0. Do not run the full suite. Do not edit a tsconfig.

## REPORT BACK
- Lead with: can a tool invocation be observed after the fact? YES (how) or NO (why not).
- The exact verified selectors/text, and the disabled-vs-enabled difference.
- What shape you added and what it now returns.
- Your gate: `tests`/`pass`/`fail` + mutation red.
- What remains unobservable, and what that means for a tool-calling layer.
