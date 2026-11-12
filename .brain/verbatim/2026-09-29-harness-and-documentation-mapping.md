Repo: /home/me/Documents/projects/ui2api (cwd is already here). READ-ONLY classification. Your slice is HARNESS + DOCUMENTATION mapping.

HARD RULES:
- READ-ONLY: no edits, no test runs, no launching/starting/stopping any browser or service. Grep and read only.
- Do NOT read or inspect any file whose name contains: js-exec, answer-echo-guard, model-select, no-fabricated-traffic, native-tool-call-wire, kimi-native-tool-readback. Do NOT read test/helpers/ or test/fixtures/.
- Wrap EVERY bash command: `timeout -k 5 <secs> <cmd>` (use 20-30s). Exit 124 = report it, never loop.

SCOPE (do exactly these, nothing else):
A) package.json — the "scripts" block. Report the EXACT value of the "test" script and the EXACT value of the "test:unit" script, each with its line number (quote them verbatim).
B) test/integration.ts — determine whether and HOW it imports/runs the other test/*.test.ts files (e.g. imports, a glob, node:test runner, etc.). Quote the relevant import/runner lines with path:line.
C) Docs: run a bounded search over docs/**/*.md, README.md, AGENTS.md for: `test:unit`, `npm test`, `npm run test`, `integration.ts`, `test/integration`. Report EVERY place the two npm scripts or test/integration.ts are described, with file:line and a short quote. If no doc describes the `npm test` vs `npm run test:unit` distinction, say so explicitly and list the files you searched. Also report whether package.json itself documents them (a "scripts" section is code, not a doc).

OUTPUT format — return ONLY these compact blocks, no preamble:
DOC-MAP item 1 (package test script): COMMAND: <verbatim> | LINE: package.json:<n>
DOC-MAP item 2 (package test:unit script): COMMAND: <verbatim> | LINE: package.json:<n>
INTEGRATION-HARNESS: does test/integration.ts run the *.test.ts files? <yes/no/unclear> | evidence: <verbatim quoted line(s) with path:line>
NPM-SCRIPT-DOC: <quoted doc lines with file:line, or "none found — searched: <list>">
WHY: <one sentence per block, optional>
