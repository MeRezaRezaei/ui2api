READ-ONLY AUDIT — DOC-CLAIM SWEEP. Repo: /home/me/Documents/projects/ui2api. ABSOLUTE RULES: you must NOT modify, create, or delete ANY file. NO git commands. Do NOT run the test suite. NO browser. Never write to data/. Read only. Be fast and terse — use grep aggressively, read only the hits that matter. Budget your effort: a prior attempt at this task died; keep it tight.

CONTEXT: the doctrine is "never fabricate". We need to know where the DOCS claim a capability is VERIFIED while nothing in test/ asserts its output. 38 capability ids across 7 sites:
- chatgpt (7): chatgpt_chat, chatgpt_conversation_crud, chatgpt_web_search, chatgpt_upload_attach, chatgpt_artifacts, chatgpt_gpts, chatgpt_voice
- claude (5): claude_chat, claude_list_conversations, claude_extended_thinking, claude_artifacts, claude_web_search
- copilot (5): copilot_chat, copilot_search_mode, copilot_thinking_mode, copilot_history, copilot_image_gen
- deepseek (4): deepseek_chat, deepseek_list_conversations, deepseek_reasoner, deepseek_web_search
- duckduckgo (6): duckduckgo_chat, duckduckgo_web_search, duckduckgo_model_picker, duckduckgo_file_upload, duckduckgo_reasoning, duckduckgo_chat_history
- gemini (5): gemini_chat, gemini_list_conversations, gemini_model_list, gemini_search_toggle, gemini_file_upload
- kimi (6): kimi_chat, kimi_web_search, kimi_list_conversations, kimi_file_upload, kimi_long_context, kimi_model_list

SOURCES (grep -rn over each):
1. capabilities/<site>/manifest.json for all 7 sites — look for any per-capability `status`, `verified`, `verifiedAt`, or similar MACHINE-READABLE verification claim.
2. capabilities/<site>/metadata.json for all 7 — same.
3. capabilities/README.md — the walled/scaffold/dead-end inventory.
4. capabilities/<site>/CAPABILITIES.md for all 7 — the per-site human deliverable.
5. AGENTS.md — very long. Focus on the "Site status" and "Full-surface audit fold #17f" sections. Known claims to CONFIRM/REFUTE with exact line numbers: duckduckgo "FULL-SURFACE VERIFIED (GOAL 15, 2026-09-23, headed Xvfb ALL_OK=true)" for all six; deepseek "proof PASS 11462" / "VERIFIED LIVE 2026-09-19"; gemini "verified earlier", "answered PONG"; kimi "proof PASS 13965".
6. capabilities/<site>/session.lock.json for all 7 — `locked`, `status`, `capturedAt` fields. A `locked:false / awaiting-capture` is an honest signal.
7. .brain/verbatim-goals.md if readable — the goals index cited by AGENTS.md.

KNOWN FROM PRIOR AUDITORS (do not re-derive, use as context):
- claude: docs are CONSERVATIVE — CAPABILITIES.md:127-133 marks all five `declared (not verified)`; no metadata.json; no status field. Gap is inverted (docs under-claim).
- deepseek: capabilities/deepseek/profile.json:22 says `note: "SCAFFOLD — composer/answer/new-chat/dismiss selectors are UNVERIFIED candidate guesses"` while manifest.json and AGENTS.md call it VERIFIED LIVE. This is a known doc/code contradiction — confirm and quote both sides.
- copilot: capabilities/copilot/manifest.json:10 says "verified (static bundles)" (static only, not live); CAPABILITIES.md:101-105 marks all five `declared (not verified)`; capabilities/README.md:62 says region-gated.
- gemini: AGENTS.md:529 "verified earlier", metadata.json:11 "live-verified … answered PONG", README.md:98 "✅ live-verified"; CAPABILITIES.md:250-251 says `declared (not verified)`.
- duckduckgo: metadata.json:11-13, CAPABILITIES.md:178-183, README.md:83 all claim verified; AGENTS.md claims full-surface ALL_OK.
- chatgpt: CAPABILITIES.md:138 `declared (not verified)`; README.md:107 "awaiting first live capture" — docs honest.
- kimi: NOT YET AUDITED — do this one yourself, it is the priority.

DELIVERABLE — ONLY compact markdown, terse, no preamble:
A) table: capability id | doc source (file:line) | exact claim quoted | strength (VERIFIED / live-round-trip / verified-static / unverified-candidate / scaffold / dead-end / blocked / not mentioned) | test/ references the id? (yes file:line / NO)
B) "DOC SAYS VERIFIED, NOTHING BACKS IT" — ids with a strong claim AND zero test/ references. Quote the claim + file:line.
C) "DOC/CODE CONTRADICTION" — doc status vs manifest/metadata/profile.json/session.lock.json disagreement. Quote both sides with file:line.
D) counts: how many of 38 claimed VERIFIED vs honestly unverified/scaffold/blocked/unstated; and how many claimed-verified ids have a test/ reference at all.
Quote real text. file:line everywhere. "unmeasurable: <reason>" if needed.
