READ-ONLY audit in /home/me/Documents/projects/ui2api. You must NOT modify, create, or delete any file. Do NOT run git. Do NOT run the test suite. Do NOT launch a browser. Do NOT write to data/.

Child level: L3. You do exactly this narrow read task and nothing else. Do not re-plan, do not widen scope, do not spawn further agents.

GOAL: establish, for these capability ids, (a) whether any test in test/ asserts on their OUTPUT, and (b) what the repo docs CLAIM about their verification status.

Ids: araprat_search, araprat_trending, araprat_video_detail, araprat_comment, araprat_like, araprat_follow, araprat_subscribe, araprat_upload, araprat_playlist, gmail_read_inbox, gmail_list_threads, gmail_open_thread, gmail_search, gmail_send, youtube_search, youtube_transcript, youtube_comment, youtube_like, youtube_subscribe, youtube_upload, youtube_playlist_add, hunyuan_chat, hunyuan_deep_search, hunyuan_list_conversations, hunyuan_document_qa, hunyuan_voice_mode, venice_chat, venice_image, venice_video, venice_audio, venice_list_conversations, venice_model_list.

TASKS:
1. grep test/ for each id (word boundary). For every hit, read the surrounding test and decide: is the assertion about the OUTPUT (returned data/answer/rows/sent state) or only about WIRING (dispatch table contains the id, class implements the method, manifest declares it, post-condition-shaped signature)? Quote the file:line and one line of what it asserts.
2. Note in particular what test/mutating-capability-postcondition.test.ts and test/mutation-readback-truth.test.ts actually assert (they import src/capabilities/youtube.js and gmail.js) — quote the assertion lines.
3. grep AGENTS.md, capabilities/README.md, capabilities/*/CAPABILITIES.md, capabilities/*/metadata.json, capabilities/*/manifest.json, and .brain/ (if readable) for each id. Record any place the docs call it verified / VERIFIED / live-verified, with file:line. Also report each site dir's metadata.json "status" field verbatim.
4. Report which of test/ files import runner modules at all (grep 'from "../src/capabilities/').

All commands must carry a timeout: prefix with `timeout -k 5 60 ...` etc. Never use `grep` bare via bash for content search — use the Grep tool / rg.

DELIVERABLE: compact markdown, per-capability one line: `id | output-assertion-in-test (y/n + file:line) | doc-verified-claim (y/n + file:line + the words used)`. Then a short list of any test file that gives real OUTPUT coverage for this cluster. Be precise, quote code. Say "unmeasurable: <reason>" where you cannot tell.
