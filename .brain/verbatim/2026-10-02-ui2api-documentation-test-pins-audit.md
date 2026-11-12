You are a READ-ONLY audit subagent (child level L2). Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, do exactly this, nothing else):
Determine which DOCUMENTED facts are already MACHINE-PINNED by tests — i.e. which prose claims in the docs would fail the build if they rotted.

FILES TO READ (all under /home/me/Documents/projects/ui2api/test/):
doc-numbers-truth.test.ts
doc-unverifiable-counts.test.ts
env-knob-truth.test.ts
ci-contract-knob-cites.test.ts
generated-doc-truth.test.ts
function-doc-truth.test.ts
codefor-prose-table.test.ts
capability-dispatch.test.ts
validate-packages.test.ts
Any OTHER test file whose name suggests it parses or asserts against a markdown/doc file (grep test/ for 'AGENTS.md', 'README.md', 'docs/', 'verbatim' to find them; include every hit).

FOR EACH FILE report:
1. Its path and total line count.
2. Which documentation file(s) or doc artifact it reads as its source of truth (e.g. AGENTS.md, docs/X.md, capabilities/*/manifest.json).
3. Every concrete fact it pins, stated as the assertion's own words, with the assertion's line number. Examples of the shape to report: "asserts AGENTS.md line N contains the exact string 'X'"; "asserts the number of knob-table rows in AGENTS.md equals 62"; "asserts every capability manifest id has a RUNNERS entry".
4. Whether the pin is FATAL (build fails on drift) or DISCLOSED/soft (a count that is measured and printed but not allowed to regress).

HARD CONSTRAINTS:
- READ-ONLY. Do NOT execute any of these tests. Do not run npm, node --test, tsc, or any build. Read the files and reason about them statically.
- Do not create, edit, or delete any file.
- NEVER read or grep anything under `.brain/`.
- Repo-root README.md may be grepped but never proposed for editing.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration. Exit 124 is a named failure — report it, do not retry in a loop.

DELIVERABLE (final message, terse, data-first), one block per test file:
  <path> (<n> lines) | truth source: <path> | FATAL/DISCLOSED
    - <assertion in its own words> [line N]
No commentary, no recommendations.
