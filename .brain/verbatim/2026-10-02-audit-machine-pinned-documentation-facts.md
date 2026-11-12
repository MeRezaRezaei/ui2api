READ-ONLY AUDIT. Child level L3. Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, nothing else): Determine which DOCUMENTED facts in these two test files are MACHINE-PINNED — i.e. which prose claims in docs would fail the build if they rotted.

FILES TO READ (read them IN FULL, every line):
- /home/me/Documents/projects/ui2api/test/registry-doc-truth.test.ts (1122 lines)
- /home/me/Documents/projects/ui2api/test/ci-contract-doc-commands.test.ts (529 lines)

You may also read /home/me/Documents/projects/ui2api/test/helpers/ci-contract-scan.ts and /home/me/Documents/projects/ui2api/test/helpers/doc-scan.ts ONLY if one of the two target files imports them, and then only to identify what shared scanner helper they rely on (name it, one line each).

FOR EACH FILE report:
1. Its path and total line count.
2. Which documentation file(s) / doc artifact(s) it reads as its source of truth (README.md, AGENTS.md, docs/*.md, capabilities/README.md, capabilities/*/manifest.json, etc.).
3. EVERY concrete fact it pins, stated as the assertion's OWN words, with the assertion's line number. Shape: "asserts AGENTS.md line N contains the exact string 'X'" / "asserts the knob-table row count in AGENTS.md equals 62" / "asserts every capability manifest id has a RUNNERS entry".
4. Whether each pin is FATAL (build fails on drift) or DISCLOSED/soft (a count that is measured and PRINTED but not allowed to regress).

HARD CONSTRAINTS (violating any is a failure):
- READ-ONLY. Do NOT execute any test. Do NOT run npm, node --test, tsc, npx tsx, or any build. Read files and reason statically. Reading is the only permitted action.
- Do NOT create, edit, delete, move or write ANY file.
- NEVER read, grep, or list anything under `.brain/`. If a target test file references a `.brain/` path, report only that it references it — do not open it.
- Repo-root README.md may be read/grepped but NEVER proposed for editing.
- EVERY shell command MUST be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration (a grep over one file: 10s; reading a file: 10-20s). Exit 124 is a NAMED FAILURE you report once, never retried in a loop.
- Prefer the read tool over cat/grep for reading files.

DELIVERABLE (final message, terse, data-first, NO commentary, NO recommendations), one block per file:
  <path> (<n> lines) | truth source: <path> | FATAL/DISCLOSED
    - <assertion in its own words> [line N]
Be exhaustive on the assertion list — every distinct pinned fact, not a sample. If a pin is DISCLOSED say so on that bullet line.
