READ-ONLY AUDIT. Child level L3. Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, nothing else): Determine which DOCUMENTED facts in these seven test files are MACHINE-PINNED — i.e. which prose claims in docs would fail the build if they rotted.

FILES TO READ (read each IN FULL, every line):
- /home/me/Documents/projects/ui2api/test/gate-wiring.test.ts (457 lines)
- /home/me/Documents/projects/ui2api/test/doc-allow-list-liveness.test.ts (224 lines)
- /home/me/Documents/projects/ui2api/test/served-routes-truth.test.ts (107 lines)
- /home/me/Documents/projects/ui2api/test/cli-command-coverage.test.ts (61 lines)
- /home/me/Documents/projects/ui2api/test/cli-argv.test.ts (253 lines)
- /home/me/Documents/projects/ui2api/test/verbatim-index.test.ts (62 lines)
- /home/me/Documents/projects/ui2api/test/disclaimer.test.ts (20 lines)

FOR EACH FILE report:
1. Its path and total line count.
2. Which documentation file(s) / doc artifact(s) it reads as its source of truth (e.g. AGENTS.md, README.md, docs/ENGINE.md, docs/ONBOARDING.md, docs/TROUBLESHOOTING.md, docs/verbatim.md, an allow-list doc, src/cli.ts).
3. EVERY concrete fact it pins, stated as the assertion's OWN words, with the assertion's line number. Shape: "asserts every cli command in src/cli.ts appears in AGENTS.md's Commands block" / "asserts README.md contains the exact string 'X'".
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
