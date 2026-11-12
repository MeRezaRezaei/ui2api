READ-ONLY AUDIT — TEST-TREE COVERAGE SWEEP. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). ABSOLUTE RULES: you must NOT modify, create, or delete ANY file. NO git commands. Do NOT run the test suite. NO browser. Never write to data/. Read only.

YOUR JOB: establish, with EVIDENCE, which test files in test/ give OUTPUT-LEVEL (behavioural) coverage of the CHAT-DRIVING capability runners, versus only STRUCTURAL coverage.

Clusters under audit (39 capabilities across 7 runners):
- chatgpt: chatgpt_chat, chatgpt_conversation_crud, chatgpt_web_search, chatgpt_upload_attach, chatgpt_artifacts, chatgpt_gpts, chatgpt_voice
- claude: claude_chat, claude_list_conversations, claude_extended_thinking, claude_artifacts, claude_web_search
- copilot: copilot_chat, copilot_search_mode, copilot_thinking_mode, copilot_history, copilot_image_gen
- deepseek: deepseek_chat, deepseek_list_conversations, deepseek_reasoner, deepseek_web_search
- duckduckgo: duckduckgo_chat, duckduckgo_web_search, duckduckgo_model_picker, duckduckgo_file_upload, duckduckgo_reasoning, duckduckgo_chat_history
- gemini: gemini_chat, gemini_list_conversations, gemini_model_list, gemini_search_toggle, gemini_file_upload
- kimi: kimi_chat, kimi_web_search, kimi_list_conversations, kimi_file_upload, kimi_long_context, kimi_model_list

TASKS:
1. `grep -rln "src/capabilities/" test/` — every test that imports ANY runner module. List them.
2. For EACH such test file, read it and report: which runner module it imports (the exact `import ... from "../src/capabilities/X"` line, quoted), and for each assertion — does it assert on a real OUTPUT value/shape, or only on dispatch-table membership, a config/selector constant, a helper function's pure return, or a structural post-condition shape? Classify each test() as OUTPUT-LEVEL or STRUCTURAL/PURE.
3. `grep -rn` each of the 39 capability id strings across test/ (they may appear in dispatch-table tests or manifest-validation tests WITHOUT importing the runner). Report which capability ids appear in test/ at all, and in which file/line.
4. Determine which of the 7 runner modules have NO test import at all.
5. Look for tests that use a MOCK/FIXTURE page (e.g. a fake Browser/Page double, a data: URL, a local HTML fixture) to exercise a runner's `run()` offline. If any exist for our 7 sites, name them — those are the only real behavioural tests possible without a browser.
6. Note test/capability-dispatch.test.ts's role precisely: does it assert OUTPUT for any runner, or only that manifest capability ↔ dispatch case ↔ runner class are in sync? Quote the key assertions.

DELIVERABLE — return ONLY compact markdown, no preamble:
A) A table: test file | runner module imported (or none) | capability ids touched | assertion level (OUTPUT-LEVEL / STRUCTURAL / PURE) | what it actually proves
B) A list of the 7 runner modules with NO test import at all.
C) A list of the 39 capability ids that appear NOWHERE in test/.
D) A short honest verdict: of the 39 capabilities, how many have ANY output-level assertion anywhere in test/, and how many are structural-only.
Quote real code (import lines, assert lines). Use file:line everywhere. If something is undeterminable say "unmeasurable: <reason>". Be terse.
