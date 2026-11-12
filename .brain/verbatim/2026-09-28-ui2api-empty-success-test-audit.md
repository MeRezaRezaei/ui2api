READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test).

HARD RULES (violating any = failure):
- You must NOT modify, create, or delete ANY file. No edits, no writes.
- NO git commands of any kind.
- Do NOT run the test suite (not even a single test file). Do NOT run a browser. Do NOT write to data/.
- Every shell command MUST be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>` (10-30s for reads/greps). Exit 124 is a named failure you report, never a silent retry loop.
- Read-only reads/greps only. `npx tsx` FORBIDDEN.

YOUR SLICE (child level L3 — do exactly this narrow thing, do NOT widen, do NOT re-plan, do NOT spawn further agents):
For EACH of these test files, read it IN FULL and report EXACTLY what it asserts:

test/site-status-truth.test.ts
test/doc-numbers-truth.test.ts
test/generated-doc-truth.test.ts
test/session-lock-honesty.test.ts
test/no-fabricated-traffic.test.ts
test/mutating-capability-postcondition.test.ts
test/no-internal-error-echo.test.ts
test/mutation-readback-truth.test.ts
test/capability-allowlist.test.ts
test/status-honesty.test.ts
test/capability-inventory.test.ts
test/restriction-markers.test.ts
test/no-recipe-visibility.test.ts
test/capability-dispatch.test.ts
test/capability-dispatch-table.test.ts
test/gate-wiring.test.ts
test/registry-doc-truth.test.ts
test/doc-unverifiable-counts.test.ts
test/readiness-evidence-truth.test.ts
test/requirements-seam-honesty.test.ts
test/session-lock-source-truth.test.ts
test/function-doc-truth.test.ts

For each file report:
a) `file:line` for each `test(...)`/`it(...)` block, and a ONE-LINE precise statement of what the assertion actually checks (be concrete: does it read a file? parse JSON? call a runner? assert a string?).
b) CLASSIFICATION: is the test (i) WIRING/STRUCTURE only (e.g. asserts a runner is registered, a manifest field exists, a package file parses), (ii) OUTPUT-KEYED (asserts on the actual data/answer/row-list a capability returns, even with a stub/mock/fixture), or (iii) PROSE/DOC-STRING only (asserts a doc contains or does not contain a string)?
c) THE CRUX ANSWER: could this test FAIL if a capability runner returned `ok:true` with an EMPTY or PLACEHOLDER answer (e.g. `{ok:true, answer:""}` or `{ok:true, rows:[]}`)? Answer YES / NO / PARTIAL per test block, with the CODE REASON (quote the assertion line that does or does not catch it).

Pay special attention to any place that asserts on `ok`, `answer`, `rows`, `results`, `text`, `data` being non-empty. And note explicitly where a gate exists but only over STATIC files (manifest/recipe/CAPABILITIES.md) and never touches a runner's return value.

OUTPUT FORMAT — compact markdown only:
A) One table: `file | test:line | one-line what it asserts | class (wiring/output/prose) | catches empty-as-success? (YES/NO/PARTIAL) + code reason`
B) A short list of the files that are PURELY structural (wiring/prose) — i.e. cannot catch a runner returning empty success.

Be precise with line numbers. Quote the assertion source. Do not generalize.
