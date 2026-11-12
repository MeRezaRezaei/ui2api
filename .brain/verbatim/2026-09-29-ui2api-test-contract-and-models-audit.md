Repo /home/me/Documents/projects/ui2api. READ-ONLY task. Do NOT edit, do NOT commit, do NOT git add.

Read these three test files in full:
- test/v1-surface-agreement.test.ts
- test/native-tool-call-wire.test.ts
- test/model-capability-truth.test.ts

Report back:
1. Every assertion in them that constrains (a) the `usage` field, (b) `finish_reason`, (c) the shape/content of choices[0].message (content null vs string, tool_calls), (d) GET /v1/models and whether a single-model GET /v1/models/<id> route is expected, (e) anything that reads src/prompt/openai.ts AS TEXT (regex/source-scanning gates) — quote the exact regex and what it requires. Source-scanning gates are the most important thing to get right; a new export or a changed comment can break them.
2. The exact command each test file is run with (check package.json scripts), and the current PASS/FAIL counts from a real run of just those three files:
   timeout -k 5 300 npx tsx --test --test-timeout=120000 test/v1-surface-agreement.test.ts test/native-tool-call-wire.test.ts test/model-capability-truth.test.ts
   Report the real `# tests` / `# pass` / `# fail` lines.
3. Whether http.ts routes /v1/models/<id> (single model retrieve) today, and how routes are matched (search src/prompt/http.ts for /v1).

Be exact and quote lines. No summarising of regexes.
