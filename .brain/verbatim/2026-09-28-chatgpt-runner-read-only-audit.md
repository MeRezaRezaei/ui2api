READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). ABSOLUTE RULES: you must NOT modify, create, or delete ANY file. NO git commands. Do NOT run the test suite. NO browser. Never write to data/. Read only.

CONTEXT: The project doctrine is "never fabricate": a capability runner that drives a real AI-chat site through a real browser must NEVER return a plausible-looking FAKE answer and must NEVER treat an empty result as success. The suite is overwhelmingly STRUCTURAL (runner wired to manifest) not BEHAVIOURAL (runner actually produces what it claims).

Runner contract: `run(capability, args) -> Promise<{ ok: boolean } & object>`. Login-gated short-circuit is `loginGatedResult(siteId, capability)` in src/capabilities/gated.ts returning `{ok:false, loginGated:true}`.

YOUR SITE: `chatgpt` — 7 capabilities: chatgpt_chat, chatgpt_conversation_crud, chatgpt_web_search, chatgpt_upload_attach, chatgpt_artifacts, chatgpt_gpts, chatgpt_voice.
Runner file: /home/me/Documents/projects/ui2api/src/capabilities/chatgpt.ts (385 lines). Also read anything it imports that matters (e.g. src/capabilities/gated.ts, shared helpers).

MEASURE, per capability, with EXACT file:line citations and QUOTED code:
1. `impl`: implemented / honest-stub / login-gated / unknown-fallback. Quote the `case` arm (or the branch) verbatim.
2. `empty-as-success` (y/n + snippet): COULD this arm return `ok: true` while the claimed payload (answer text, row list, model list) is empty/absent/default? Hunt specifically for: `ok: true` paired with `data` that can be `[]`/`""`/null; a `catch` that returns `ok: true`; `.catch(() => false)`, `?? []`, `||` defaults silently yielding empty; a missing length/emptiness check where the answer text IS the payload; a `selected: active ? active.full : null` style; a toggle returning ok:true off a mere pre-condition read (e.g. "the button exists" reported as "the toggle is now on") with no post-read confirming the state flipped.
3. `fabrication`: any hardcoded/canned answer text or synthesized request not read off the live page. NOTE: a runner delegating to the SITE'S OWN in-page fetch is NOT fabrication. A constant string returned as the answer IS.
4. `behavioural-test` (y/n): a test in test/ that imports this runner module (`from "../src/capabilities/chatgpt`) AND asserts on its OUTPUT (not just dispatch-table membership). Known importers today: test/attach-gate.test.ts (duckduckgo), test/capability-dispatch.test.ts (kimi), test/gemini-wire.test.ts (gemini-rpc), test/mutating-capability-postcondition.test.ts, test/mutation-readback-truth.test.ts (gmail). VERIFY by grep: `grep -rn "capabilities/chatgpt" test/`. Also grep each capability id string (`chatgpt_chat`, `chatgpt_conversation_crud`, `chatgpt_web_search`, `chatgpt_upload_attach`, `chatgpt_artifacts`, `chatgpt_gpts`, `chatgpt_voice`) across test/ to catch tests reaching it another way.
5. `output-verified` (y/n): at least one assertion keyed to the OUTPUT SHAPE/values, not merely dispatch-table membership or a structural post-condition shape.
6. `doc-claim`: grep AGENTS.md, capabilities/README.md, capabilities/chatgpt/CAPABILITIES.md, capabilities/chatgpt/metadata.json, capabilities/chatgpt/manifest.json, and .brain/ (if readable) for each capability id. If docs say `verified`/VERIFIED, record that AND whether any test backs that OUTPUT.

DELIVERABLE — return ONLY compact markdown, no preamble:
A) A table with columns: capability | impl | empty-as-success (y/n + snippet) | fabrication-risk | behavioural-test | output-verified | doc-claims-verified | RISK + reason
B) "FAKE-RETURN CANDIDATES" — capabilities where a fabricated/empty answer could pass today, with file:line and exact offending code.
C) "HONESTLY GATED/BLOCKED" — legitimate ok:false that must be reported, not fixed.
Quote real code. If something is undeterminable say "unmeasurable: <reason>". Be terse.
