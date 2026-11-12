READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). ABSOLUTE RULES: you must NOT modify, create, or delete ANY file. NO git commands. Do NOT run the test suite. NO browser. Never write to data/. Read only.

CONTEXT: The project doctrine is "never fabricate": a capability runner that drives a real AI-chat site through a real browser must NEVER return a plausible-looking FAKE answer and must NEVER treat an empty result as success. The suite is overwhelmingly STRUCTURAL (runner wired to manifest) not BEHAVIOURAL (runner actually produces what it claims).

Runner contract: `run(capability, args) -> Promise<{ ok: boolean } & object>`. Login-gated short-circuit is `loginGatedResult(siteId, capability)` in src/capabilities/gated.ts returning `{ok:false, loginGated:true}`.

YOUR SITE: `kimi` — 6 capabilities: kimi_chat, kimi_web_search, kimi_list_conversations, kimi_file_upload, kimi_long_context, kimi_model_list.
Runner file: /home/me/Documents/projects/ui2api/src/capabilities/kimi.ts (663 lines). Also read anything it imports that matters.
IMPORTANT: test/capability-dispatch.test.ts is KNOWN to import the kimi runner. Read it and determine exactly WHAT it imports (the runner class, or just the dispatch table?) and what it asserts — dispatch-table membership only, or OUTPUT values? This is the single most important question for your site: the dispatch table only proves the runner is wired, not that it works.

MEASURE, per capability, with EXACT file:line citations and QUOTED code:
1. `impl`: implemented / honest-stub / login-gated / unknown-fallback. Quote the `case` arm (or the branch) verbatim.
2. `empty-as-success` (y/n + snippet): COULD this arm return `ok: true` while the claimed payload (answer text, row list, model list, file chip) is empty/absent/default? Hunt specifically for: `ok: true` paired with `data` that can be `[]`/`""`/null; a `catch` that returns `ok: true`; `.catch(() => false)`, `?? []`, `||` defaults silently yielding empty; a missing length/emptiness check where the answer text IS the payload; a `selected: active ? active.full : null` style; a toggle (kimi_web_search) returning ok:true off a mere pre-condition read (toolkit row clicked) with no post-read confirming the chip/state actually flipped.
3. `fabrication`: any hardcoded/canned answer text or synthesized request not read off the live page. NOTE: a runner delegating to the SITE'S OWN in-page fetch (Kimi uses localStorage `access_token` Bearer on notilo.kimi.com/apiv2) is NOT fabrication. A constant string returned as the answer IS.
4. `behavioural-test` (y/n): a test in test/ that imports this runner module AND asserts on its OUTPUT. Read test/capability-dispatch.test.ts IN FULL. Also grep `grep -rn "capabilities/kimi" test/` and grep each capability id string across test/.
5. `output-verified` (y/n): at least one assertion keyed to the OUTPUT SHAPE/values, not merely dispatch-table membership or a structural post-condition shape.
6. `doc-claim`: grep AGENTS.md, capabilities/README.md, capabilities/kimi/CAPABILITIES.md, capabilities/kimi/metadata.json, capabilities/kimi/manifest.json, and .brain/ (if readable) for each capability id. If docs say `verified`/VERIFIED, record that AND whether any test backs that OUTPUT.

DELIVERABLE — return ONLY compact markdown, no preamble:
A) A table with columns: capability | impl | empty-as-success (y/n + snippet) | fabrication-risk | behavioural-test | output-verified | doc-claims-verified | RISK + reason
B) "FAKE-RETURN CANDIDATES" — capabilities where a fabricated/empty answer could pass today, with file:line and exact offending code.
C) "HONESTLY GATED/BLOCKED" — legitimate ok:false that must be reported, not fixed.
D) Exactly what test/capability-dispatch.test.ts covers w.r.t. kimi (quote the assertions).
Quote real code. If something is undeterminable say "unmeasurable: <reason>". Be terse.
