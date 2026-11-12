READ-ONLY AUDIT of /home/me/Documents/projects/ui2api (TypeScript, node:test). You must NOT modify, create, or delete ANY file. No git commands. Do not run the full test suite. No browser. Do not write to data/. You MAY spawn subagents (L3) with the same read-only rules.

## Context
This project's absolute doctrine is "never fabricate": a capability runner driving a real AI-chat site through a real browser must NEVER return a plausible-looking FAKE answer, and must NEVER treat an empty result as success. The suite is overwhelmingly STRUCTURAL (runner wired to manifest, profile parses) not BEHAVIOURAL (runner actually produces the thing it claims). Measure the gap for the CHAT-DRIVING cluster.

Runner contract: `run(capability, args)` -> `{ ok: boolean } & object` (src/prompt/capability-dispatch.ts). Login-gated short-circuit is `loginGatedResult()` in src/capabilities/gated.ts returning `{ok:false, loginGated:true}`.

## YOUR SITES (7 runners, 39 capabilities)
- `chatgpt` (7): chatgpt_chat, chatgpt_conversation_crud, chatgpt_web_search, chatgpt_upload_attach, chatgpt_artifacts, chatgpt_gpts, chatgpt_voice — src/capabilities/chatgpt.ts
- `claude` (5): claude_chat, claude_list_conversations, claude_extended_thinking, claude_artifacts, claude_web_search — src/capabilities/claude.ts
- `copilot` (5): copilot_chat, copilot_search_mode, copilot_thinking_mode, copilot_history, copilot_image_gen — src/capabilities/copilot.ts
- `deepseek` (4): deepseek_chat, deepseek_list_conversations, deepseek_reasoner, deepseek_web_search — src/capabilities/deepseek.ts
- `duckduckgo` (6): duckduckgo_chat, duckduckgo_web_search, duckduckgo_model_picker, duckduckgo_file_upload, duckduckgo_reasoning, duckduckgo_chat_history — src/capabilities/duckduckgo.ts
- `gemini` (5): gemini_chat, gemini_list_conversations, gemini_model_list, gemini_search_toggle, gemini_file_upload — src/capabilities/gemini.ts (+ src/capabilities/gemini-rpc.ts)
- `kimi` (6): kimi_chat, kimi_web_search, kimi_list_conversations, kimi_file_upload, kimi_long_context, kimi_model_list — src/capabilities/kimi.ts

## MEASURE, per capability
1. `impl`: implemented / honest-stub / login-gated / unknown-fallback. Quote the `case` arm.
2. `empty-as-success`: COULD this arm return `ok: true` while the claimed payload (answer text, row list, model list) is empty/absent/default? Hunt: `ok: true` with `data` that can be `[]`/`""`/null; a `catch` that returns ok:true; `.catch(() => false)`, `?? []`, `||` defaults silently yielding empty; a missing length check where the answer text IS the payload; a `selected: active ? active.full : null` style; a toggle returning ok:true off a mere pre-condition read. Quote exact code + file:line.
3. `fabrication`: any hardcoded/canned answer text or synthesized request not read off the live page. (A runner delegating to the SITE'S own in-page fetch is NOT fabrication. A constant string returned as the answer IS.)
4. `behavioural-test` (y/n): a test in test/ that imports this runner module (`from "../src/capabilities/`) AND asserts on its OUTPUT. Only these import runner modules today — verify by grep: test/attach-gate.test.ts (imports duckduckgo), test/capability-dispatch.test.ts (imports kimi), test/gemini-wire.test.ts (imports gemini-rpc), test/mutating-capability-postcondition.test.ts, test/mutation-readback-truth.test.ts (gmail). Also grep each capability id string across test/ to catch tests that reach it another way.
5. `output-verified` (y/n): at least one assertion keyed to the OUTPUT SHAPE/values, not merely dispatch-table membership or a structural post-condition shape.
6. `doc-claim`: grep AGENTS.md, capabilities/README.md, capabilities/*/CAPABILITIES.md, capabilities/*/metadata.json, .brain/ (if readable) for the capability id. If the docs say `verified`/VERIFIED, record it AND whether any test backs that OUTPUT.

## DELIVERABLE — return ONLY compact markdown:
A) Table: `capability | site | impl | empty-as-success (y/n + snippet) | fabrication-risk | behavioural-test | output-verified | doc-claims-verified | RISK + reason`
B) "FAKE-RETURN CANDIDATES" — capabilities where a fabricated/empty answer could pass today, with file:line and the exact offending code.
C) "HONESTLY GATED/BLOCKED" — legitimate ok:false that must be reported, not fixed.
D) Existing test files already giving output coverage for your cluster.

Quote real code. If something is undeterminable say "unmeasurable: <reason>".
