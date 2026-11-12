READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). ABSOLUTE RULES: you must NOT modify, create, or delete ANY file. NO git commands. Do NOT run the test suite. NO browser. Never write to data/. Read only.

CONTEXT: The project doctrine is "never fabricate": a capability runner that drives a real AI-chat site through a real browser must NEVER return a plausible-looking FAKE answer and must NEVER treat an empty result as success. The suite is overwhelmingly STRUCTURAL (runner wired to manifest) not BEHAVIOURAL (runner actually produces what it claims).

Runner contract: `run(capability, args) -> Promise<{ ok: boolean } & object>`. Login-gated short-circuit is `loginGatedResult(siteId, capability)` in src/capabilities/gated.ts returning `{ok:false, loginGated:true}`.

YOUR SITE: `gemini` — 5 capabilities: gemini_chat, gemini_list_conversations, gemini_model_list, gemini_search_toggle, gemini_file_upload.
Runner file: /home/me/Documents/projects/ui2api/src/capabilities/gemini.ts (680 lines). Also read /home/me/Documents/projects/ui2api/src/capabilities/gemini-rpc.ts (253 lines) fully — it is a second code path (an in-page RPC / fetch delegation) and is imported by test/gemini-wire.test.ts. Determine precisely what test/gemini-wire.test.ts asserts: real OUTPUT values, or only that a request is shaped/hooked?
IMPORTANT: AGENTS.md says gemini file_upload is an "Honest unverified-candidate" and that all stored gemini sources replay signed-out. Audit whether the code's honest verdicts match.

MEASURE, per capability, with EXACT file:line citations and QUOTED code:
1. `impl`: implemented / honest-stub / login-gated / unknown-fallback. Quote the `case` arm (or the branch) verbatim.
2. `empty-as-success` (y/n + snippet): COULD this arm return `ok: true` while the claimed payload (answer text, row list, model list, file chip) is empty/absent/default? Hunt specifically for: `ok: true` paired with `data` that can be `[]`/`""`/null; a `catch` that returns `ok: true`; `.catch(() => false)`, `?? []`, `||` defaults silently yielding empty; a missing length/emptiness check where the answer text IS the payload; a `selected: active ? active.full : null` style; a toggle (gemini_search_toggle) returning ok:true off a mere pre-condition read with no post-read confirming the state flipped.
3. `fabrication`: any hardcoded/canned answer text or synthesized request not read off the live page. IMPORTANT NUANCE: gemini-rpc.ts may delegate to the SITE'S OWN in-page fetch — that is NOT fabrication. But a constant string returned as the answer IS. Judge each path.
4. `behavioural-test` (y/n): a test in test/ that imports this runner module (`from "../src/capabilities/gemini` or `gemini-rpc`) AND asserts on its OUTPUT. Read test/gemini-wire.test.ts IN FULL and say exactly what it imports and asserts.
5. `output-verified` (y/n): at least one assertion keyed to the OUTPUT SHAPE/values, not merely dispatch-table membership or a structural post-condition shape.
6. `doc-claim`: grep AGENTS.md, capabilities/README.md, capabilities/gemini/CAPABILITIES.md, capabilities/gemini/metadata.json, capabilities/gemini/manifest.json, and .brain/ (if readable) for each capability id. If docs say `verified`/VERIFIED, record that AND whether any test backs that OUTPUT.

DELIVERABLE — return ONLY compact markdown, no preamble:
A) A table with columns: capability | impl | empty-as-success (y/n + snippet) | fabrication-risk | behavioural-test | output-verified | doc-claims-verified | RISK + reason
B) "FAKE-RETURN CANDIDATES" — capabilities where a fabricated/empty answer could pass today, with file:line and exact offending code.
C) "HONESTLY GATED/BLOCKED" — legitimate ok:false that must be reported, not fixed.
D) What test/gemini-wire.test.ts actually covers (exact assertions), and whether it touches the runner's `run()` at all.
Quote real code. If something is undeterminable say "unmeasurable: <reason>". Be terse.
