Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Work only in files you name explicitly below; report before touching anything outside them.

## THE OPEN ITEM, verbatim from the project's own goal log (.brain/verbatim-goals.md, ROUND N+92, "STILL OPEN"):

> `google-ai-search` is stamped `chat` with no `*_chat` tool so its generated map under-generates `/v1`

## Background you need

- The repo generates per-site consumer maps (MCP/ACP servers, PHP clients) from each package's `manifest.json` under `capabilities/<id>/`. The map is data-driven; a capability is only emitted as a tool if the manifest actually declares it.
- A package is only supposed to be marked driveable-chat if it genuinely is. `src/prompt/registry.ts` has a `defaultChatSurface()` gate (referred to as GOAL 30/32/34) that decides which ids appear on `GET /sites`, on `prompt --sites`, and on the OpenAI-compatible `GET /v1/models` + `POST /v1/chat/completions` surface. `chat.model` is deliberately emitted ONLY on driveable chat packages, so `/v1` never advertises chat it cannot serve.
- `google-ai-search` is currently stamped as a chat package but has NO `*_chat` capability in its manifest, so its generated map under-generates: a consumer materializing from the map gets a chat model with no chat tool.

## YOUR TASK

1. Establish the FACTS first, do not assume the diagnosis is still true:
   - `cat capabilities/google-ai-search/manifest.json` — what does it declare, and is it stamped chat?
   - Find how the stamp is set: grep for `google-ai-search` across `src/`, `capabilities/`, and `test/`.
   - Find the code that builds the generated map and the `defaultChatSurface()` gate, and identify exactly where a `chat`-stamped package with no chat capability is admitted.
2. Decide, with evidence, what the CORRECT state is. The repo's red lines are: never claim a capability is verified without a live round-trip, and never advertise chat the runtime cannot serve. So the honest options are (a) `google-ai-search` genuinely IS driveable chat and its manifest is missing a `google-ai-search_chat` capability that the runtime actually implements — then the manifest is wrong; or (b) it is NOT driveable chat and the chat stamp is wrong — then the stamp must go. Check whether a runner exists in `src/capabilities/` for it and whether a dispatch entry is wired in `src/prompt/http.ts` (there is a dispatch table now — see the GOAL 140 commit; do not look for 33 copy-pasted blocks, they are gone).
3. Implement the minimal correct fix, following the existing truth-gate pattern in this codebase (look at how GOAL 34 / GOAL 48 / GOAL 61 enforce the "never advertise chat you cannot serve" rule — match that idiom, do not invent a new mechanism).
4. Add a test inside a real top-level `test(...)` (this repo's rule: a pin nobody counts is a pin nobody reads — NEVER put assertions in a bare `describe` body) that FAILS if any `chat`-stamped package lacks a `*_chat` capability, deriving the list from the real manifests so the pin cannot rot. Place it where the sibling gates live (`test/capability-dispatch.test.ts` or `test/validate-packages.test.ts` — pick the one whose purpose actually fits and say why).
5. Verify by MUTATION: prove the new pin can fail — deliberately break the invariant in a scratch copy or by a temporary edit you revert, and show the pin goes red. Report the real red output.
6. Run the affected test files and `npx tsc --noEmit`. Report the REAL counts printed by the run (never invent a number). Do NOT run the whole suite — the full suite is CI's lane.

## CONSTRAINTS
- Do NOT weaken or delete an existing assertion to get green.
- Do NOT add a fake/placeholder `*_chat` capability that no runner implements — that would be fabricating a capability, which is the single worst thing you can do in this repo. If the manifest is missing a real capability, prove the runner implements it; if there is no runner, the honest fix is to REMOVE the chat stamp, not to invent the tool.
- Never claim live verification you did not perform. If the correct fix requires a live browser round-trip that you cannot do, implement the honest downgrade and say so explicitly.

## REPORT BACK
- The facts (manifest contents, where the chat stamp comes from, whether a runner/dispatch exists).
- Which option you took (a) or (b) and WHY, with the evidence.
- The diff you made, the new pin's name and location, and its mutation proof (real red output).
- Test counts + tsc result.
Be honest about anything you could not verify.
