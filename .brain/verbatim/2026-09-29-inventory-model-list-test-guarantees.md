READ-ONLY investigation in /home/me/Documents/projects/ui2api. Do NOT edit, commit, run the full test suite, restart services, or write to data/. Wrap any command in `timeout -k 5 <secs>`.

TASK: Inventory exactly what these existing tests guarantee about the advertised model list (`GET /v1/models`, `defaultChatProfiles()`, `defaultChatSurface()`):

- test/v1-surface-agreement.test.ts
- test/chat-surface-merge.test.ts
- test/openai-surface.test.ts
- test/openai-full-contract-truth.test.ts
- test/model-capability-truth.test.ts
- test/served-routes-truth.test.ts
- test/registry.test.ts
- test/capability-allowlist.test.ts

For EACH test file:
1. Quote the ACTUAL assertion lines verbatim with file:line (use `sed -n`/`Read`).
2. State precisely what each assertion proves.
3. Classify each assertion as one of:
   - ROUTING = the id is accepted / not 404 / appears in a list
   - SHAPE = the response has the right fields/structure
   - WORKING = a real answer is actually produced (never fabricate this)
4. Note whether any test asserts a live/real answer for a specific model id.

Also check src/prompt/registry.ts (defaultChatProfiles / defaultChatSurface) and how the /v1/chat/completions unknown_model path works (grep unknown_model in src/) — quote the code that returns 404 unknown_model so we know what the routing gate actually exercises.

DELIVER: a markdown table with columns | file:line | quoted assertion | ROUTING/SHAPE/WORKING | what it proves |, then a short honest verdict on whether ANY existing test proves a model can actually answer. Do not editorialize beyond the evidence.
