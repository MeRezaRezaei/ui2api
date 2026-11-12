Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents are working in the same tree — stay strictly inside the files named below and report before touching anything outside them.

## THE OPEN ITEM, quoted verbatim from the project's own goal log (`.brain/verbatim-goals.md`, ROUND N+92 "STILL OPEN"):

> `google-ai-search` is stamped `chat` with no `*_chat` tool so its generated map under-generates `/v1`

## Background

- The repo generates per-site consumer maps (MCP/ACP servers, PHP clients) from each package's `manifest.json` under `capabilities/<id>/`. The map is data-driven: a capability becomes a tool only if the manifest declares it.
- A package should only be marked driveable-chat if it genuinely is. `src/prompt/registry.ts` has a `defaultChatSurface()` gate (referred to in the goal log as GOAL 30/32/34) deciding which ids appear on `GET /sites`, on `prompt --sites`, and on the OpenAI-compatible `GET /v1/models` + `POST /v1/chat/completions`. `chat.model` is deliberately emitted ONLY on driveable chat packages, so `/v1` never advertises chat it cannot serve. `google-ai-search` is stamped chat but has no `*_chat` capability, so a consumer materializing from the map gets a chat model with no chat tool.
- The same goal log records: `google-ai-search` stays BLOCKED on "portal v20 (external sign-in required)".

## YOUR TASK

1. **Establish the facts first — do not assume the stated diagnosis is still true.**
   - Read `capabilities/google-ai-search/manifest.json`: what does it declare, and is it stamped chat?
   - Grep `google-ai-search` across `src/`, `capabilities/`, and `test/`.
   - Find the code that builds the generated map and the `defaultChatSurface()` gate; identify exactly where a `chat`-stamped package with no chat capability is admitted.
2. **Decide the correct state from evidence.** The repo's red lines: never claim a capability is verified without a live round-trip, and never advertise chat the runtime cannot serve. The honest options are (a) it genuinely IS driveable chat and the manifest is missing a `google-ai-search_chat` capability the runtime actually implements → the manifest is wrong; or (b) it is not driveable → the chat stamp must go. Determine whether a runner exists in `src/capabilities/` for it and whether a dispatch entry is wired in `src/prompt/http.ts` (note: the dispatch is now a data-driven table since the GOAL 140 commit — do NOT look for the 33 copy-pasted capability blocks, they are gone).
3. **Implement the minimal correct fix**, following the existing truth-gate idiom in this codebase (see how GOAL 34 / GOAL 48 / GOAL 61 enforce "never advertise chat you cannot serve" — match that pattern; do not invent a new mechanism).
4. **Add a test** inside a real top-level `test(...)` — this repo's rule is that a pin nobody counts is a pin nobody reads, so NEVER put assertions in a bare `describe` body — that FAILS if any `chat`-stamped package lacks a `*_chat` capability, deriving the list from the real manifests so the pin cannot rot. Put it where the sibling gates live (`test/capability-dispatch.test.ts` or `test/validate-packages.test.ts` — pick the one whose purpose actually fits and say why).
5. **Verify by MUTATION**: prove the pin bites. Deliberately break the invariant (scratch copy or a temporary edit you revert) and capture the real red output.
6. Run the affected test files and `npx tsc --noEmit`. Report the REAL counts printed by the run — never invent a number. Do NOT run the full suite; the full suite is CI's lane.

## CONSTRAINTS
- Do NOT weaken or delete an existing assertion to get green.
- Do NOT add a placeholder `*_chat` capability that no runner implements. Fabricating a capability is the worst thing you can do in this repo. If the manifest is missing a real capability, PROVE the runner implements it; if there is no runner, the honest fix is to REMOVE the chat stamp, not invent the tool.
- Never claim live verification you did not perform. If the correct fix needs a live browser round-trip you cannot do, implement the honest downgrade and say so explicitly.

## REPORT BACK
- The facts: manifest contents, where the chat stamp originates, whether a runner and a dispatch entry exist.
- Which option (a) or (b) you took and WHY, with evidence.
- The diff, the new pin's name and location, and its mutation proof (real red output).
- Test counts + tsc result.
Be explicit about anything you could not verify.
