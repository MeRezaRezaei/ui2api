You are auditing the repo /home/me/Documents/projects/ui2api (TypeScript, node:test). READ-ONLY: you must NOT modify, create, or delete ANY file. Do not run git commands. Do not run the full test suite. Do not launch a browser. Do not write to data/.

You MAY spawn your own subagents (you are L2; your children are L3 — tell them the same read-only rules).

## Context
This project's absolute doctrine is "never fabricate": a capability runner that drives a real AI-chat website through a real browser must NEVER return a plausible-looking FAKE answer, and must NEVER treat an empty result as success. The test suite is overwhelmingly STRUCTURAL (runner wired to manifest, profile parses, recipe shaped) rather than BEHAVIOURAL (the runner actually produces the thing it claims). Your job is to measure the gap for ONE cluster of sites.

Capability runner contract (read src/prompt/capability-dispatch.ts and src/prompt/http.ts:98 CAPABILITY_RUNNERS): a runner class has `run(capability, args)` returning `{ ok: boolean } & object`, and `close()`. Login-gated runners return `{ok:false, loginGated:true}` via `loginGatedResult()` in src/capabilities/gated.ts.

## YOUR SITES (audit these 5 runners, 21 capabilities)
- `araprat` (9 caps): araprat_search, araprat_trending, araprat_video_detail, araprat_comment, araprat_like, araprat_follow, araprat_subscribe, araprat_upload, araprat_playlist — src/capabilities/araprat.ts
- `gmail` (5): gmail_read_inbox, gmail_list_threads, gmail_open_thread, gmail_search, gmail_send — src/capabilities/gmail.ts
- `youtube` (7): youtube_search, youtube_transcript, youtube_comment, youtube_like, youtube_subscribe, youtube_upload, youtube_playlist_add — src/capabilities/youtube.ts
- `hunyuan` (5): hunyuan_chat, hunyuan_deep_search, hunyuan_list_conversations, hunyuan_document_qa, hunyuan_voice_mode — src/capabilities/hunyuan.ts
- `venice` (6): venice_chat, venice_image, venice_video, venice_audio, venice_list_conversations, venice_model_list — src/capabilities/venice.ts

## WHAT TO MEASURE, per capability
1. `impl`: does the runner actually implement it, or does it fall into the login-gated / unknown-capability branch? Quote the `case` arm or note the fallback.
2. `empty-as-success`: could this arm return `ok: true` while the thing it claims (an answer, a row list, a sent item) is EMPTY, absent, or a fallback/default/hardcoded value? Look specifically for: `ok: true` with a `data` field that can be an empty array / empty string / null / a hardcoded literal; a `catch` that returns ok:true; a selector `.catch(() => false)` / `?? []` / `||` default that silently yields empty; a length/count check that is missing where the answer text itself is the payload. Quote the exact code.
3. `fabrication`: any hardcoded/constant answer text, canned response, or synthesized request that is not read off the live page/DOM. (Note: a runner that delegates to a real site's own page fetch is NOT fabrication. A constant string literal returned as the answer IS.)
4. `has-behavioural-test` (y/n): is there a test in test/ that imports this runner module AND asserts on its OUTPUT (the returned data/answer), as opposed to only its wiring? Note that only these files import runner modules today: test/attach-gate.test.ts, test/capability-dispatch.test.ts, test/gemini-wire.test.ts, test/mutating-capability-postcondition.test.ts, test/mutation-readback-truth.test.ts — verify by grepping `from "../src/capabilities/` yourself. Also consider tests that exercise the code without importing it (e.g. via the HTTP layer with a fake browser) — search for the capability id string in test/.
5. `output-verified` (y/n): is there at least one assertion keyed to the OUTPUT SHAPE/values of that capability (not merely that the dispatch table contains it, or that the method is a post-condition-shaped function)?
6. `doc-claim`: grep the repo docs (AGENTS.md, capabilities/README.md, capabilities/*/CAPABILITIES.md, capabilities/*/metadata.json, .brain/ if readable) for the capability id. If the docs call it `verified` / VERIFIED, record that and whether any test backs the OUTPUT.

## DELIVERABLE — return ONLY this, as compact markdown:
A) A table with one row per capability: `capability | site | impl (implemented/gated/fallback) | empty-as-success (y/n + the exact code snippet if y) | fabrication-risk (y/n) | behavioural-test (y/n) | output-verified (y/n) | doc-claims-verified (y/n) | RISK (high/med/low) + one-line reason`
B) A short list titled "FAKE-RETURN CANDIDATES" of the capabilities where a fabricated or empty answer could pass today, each with the file:line and the exact offending code.
C) A short list "HONESTLY GATED/BLOCKED" — capabilities whose ok:false is legitimate and must be reported as such, not fixed.
D) Any EXISTING test file that already provides output coverage for your cluster (so I don't duplicate it).

Be precise and quote real code. Do not speculate — if you cannot determine something, say "unmeasurable: <reason>".
