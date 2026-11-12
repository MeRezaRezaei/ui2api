READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test).

HARD RULES (violating any = failure):
- You must NOT modify, create, or delete ANY file. No edits, no writes.
- NO git commands of any kind.
- Do NOT run the test suite. Do NOT run a browser. Do NOT write to data/.
- Every shell command MUST be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure you report, never a silent retry loop.
- Read-only reads/greps only. `npx tsx` FORBIDDEN.
- Work in small batches and REPORT PROGRESS EARLY: after step 1 and step 2, emit an interim summary in your reply so partial results survive even if you are interrupted. Prefer returning a complete-but-scoped answer over an unfinished exhaustive one.

YOUR SLICE (child level L3 — do exactly this narrow thing, do NOT widen, do NOT re-plan, do NOT spawn further agents):
Build the TEST-SIDE CROSS-REFERENCE: for every capability id, does ANY file in test/ assert on that capability's OUTPUT?

Step 1 — enumerate capability ids. Use a read-only `node -e` script that requires nothing but fs: read every `capabilities/*/manifest.json`, print each site's id and its `capabilities` array. Save nothing. Print to stdout only. Also list `capabilities/*/recipes/*.json` basenames (those are capability ids too). Produce a deduped list.

Step 2 — For each of the HIGH-VALUE capability ids (the ones docs call live-verified), grep all of test/ case-insensitively for the exact id string, and report every `test/<file>.ts:line` hit with the quoted line.
The high-value ids are: duckduckgo_chat, duckduckgo_model_picker, duckduckgo_web_search, duckduckgo_file_upload, duckduckgo_reasoning, duckduckgo_chat_history, deepseek_chat, deepseek_reasoner, deepseek_web_search, deepseek_list_conversations, kimi_chat, kimi_list_conversations, kimi_model_list, kimi_web_search, kimi_file_upload, tencent_aistudio_chat, youtube_search, youtube_transcript, youtube_comment, youtube_like, youtube_subscribe, youtube_upload, youtube_playlist_add, araprat_search, araprat_trending, araprat_video_detail, araprat_comment, araprat_like, araprat_subscribe, araprat_upload, araprat_playlist, araprat_follow, gemini_chat, gemini_file_upload, gemini_web_search, gemini_list_conversations.

Step 3 — CLASSIFY each of those ids as:
  - `output-backed`: a test asserts on the actual returned data (answer text, row list, returned object fields) from that capability. Name test file + line + quote the assertion.
  - `wiring-only`: the id appears only in a dispatch table, allowlist, manifest-shape loop, or a "runner must exist" loop.
  - `untested`: appears nowhere in test/.
Be precise about the difference — a string in an array literal in a structural loop is wiring-only, even if the loop iterates the id.

Step 4 — list every test file that IMPORTS from `src/capabilities/` (grep for `capabilities/` in import statements under test/). For each: file:line of the import, which runner(s), and whether it CALLS the runner and asserts on the return value, or only imports/type-checks. Quote the key assertion.

Step 5 — read these four test files IN FULL and quote the specific assertion that (or does not) check output content: test/gemini-file-upload.test.ts, test/gemini-wire.test.ts, test/gemini-web.test.ts, test/answer-echo-guard.test.ts, test/readback-freshness.test.ts, test/mutation-readback-truth.test.ts. For each, state: does it assert a NON-EMPTY answer / row list, or only structure/mocks?

OUTPUT FORMAT — compact markdown only, no preamble:
A) Table: `capability-id | site | test hits (file:line) | classification | evidence quote / reason`
B) Table: `test file | runner imported (file:line) | calls runner + asserts output? (yes/no) | quote`
C) Plain list: ids that are `untested`.

Quote real line numbers. Do not collapse rows.
