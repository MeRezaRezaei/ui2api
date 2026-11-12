READ-ONLY AUDIT. Child level L3. Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, nothing else): Determine which DOCUMENTED facts in these five test files (plus two shared helpers) are MACHINE-PINNED — i.e. which prose claims in docs would fail the build if they rotted.

FILES TO READ (read each IN FULL, every line):
- /home/me/Documents/projects/ui2api/test/credential-leak-gate.test.ts (923 lines)
- /home/me/Documents/projects/ui2api/test/scripts-compressed-budget.test.ts (558 lines)
- /home/me/Documents/projects/ui2api/test/attach-gate.test.ts (437 lines)
- /home/me/Documents/projects/ui2api/test/production-readiness-gate.test.ts (295 lines)
- /home/me/Documents/projects/ui2api/test/readiness-evidence-truth.test.ts (126 lines)
SHARED HELPERS (read enough to name what scanning/asserting they provide):
- /home/me/Documents/projects/ui2api/test/helpers/doc-scan.ts (591 lines)
- /home/me/Documents/projects/ui2api/test/helpers/ci-contract-scan.ts (705 lines)
For the two helpers, report only: path, line count, what doc-artifact class it scans, and which of the above test files import it. Do not enumerate every helper function.

FOR EACH TEST FILE report:
1. Its path and total line count.
2. Which documentation file(s) / doc artifact(s) it reads as its source of truth (e.g. docs/VISION.md, docs/verbatim.md, docs/verbatim/ledger.md, .agents/**, docs/handoffs/**, AGENTS.md, README.md, docs/AUDIT.md).
3. EVERY concrete fact it pins, stated as the assertion's OWN words, with the assertion's line number. Shape: "asserts docs/VERBATIM.md is covered by the leak scan" / "asserts the byte budget of docs is under N".
4. Whether each pin is FATAL (build fails on drift) or DISCLOSED/soft (a count that is measured and PRINTED but not allowed to regress).

HARD CONSTRAINTS (violating any is a failure):
- READ-ONLY. Do NOT execute any test. Do NOT run npm, node --test, tsc, npx tsx, or any build. Read files and reason statically. Reading is the only permitted action.
- Do NOT create, edit, delete, move or write ANY file.
- NEVER read, grep, or list anything under `.brain/`. If a target test file references a `.brain/` path, report only that it references it — do not open it.
- Repo-root README.md may be read/grepped but NEVER proposed for editing.
- EVERY shell command MUST be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration. Exit 124 is a NAMED FAILURE you report once, never retried in a loop.
- Prefer the read tool over cat/grep for reading files.

DELIVERABLE (final message, terse, data-first, NO commentary, NO recommendations), one block per file:
  <path> (<n> lines) | truth source: <path> | FATAL/DISCLOSED
    - <assertion in its own words> [line N]
Be exhaustive on the assertion list — every distinct pinned fact, not a sample. If a pin is DISCLOSED say so on that bullet line.
