CHILD LEVEL: L2. You do EXACTLY the narrow read-only census described below and nothing else. You must NOT edit ANY file, must NOT run any test suite, must NOT commit, must NOT re-plan, must NOT spawn further subagents. Your output is ONE report of numbers.

WORKING DIR: /home/me/Documents/projects/ui2api (TypeScript, node:test). ALWAYS `export TMPDIR=/home/me/.cache/orch/tmp` before any npx/node command (/tmp/codeg-acp gives ENOSPC on tsx IPC pipes). EVERY command carries a real timeout: `timeout -k 5 120 <cmd>`. Exit 124 is a NAMED failure to report, not a retry.

GOAL: an exhaustive census of BARE TEST COUNTS in two append-only agent-registry ledger files, split into "the gate catches this" and "the gate does NOT catch this".

THE TWO FILES:
- docs/agent-registry.md   (committed, editable by the parent lane)
- .brain/agent-registry.md (committed-ish private ledger; YOU MUST NOT TOUCH IT — read only)

THE GATE'S RULES (from test/helpers/doc-scan.ts — read it yourself to confirm, do not trust my paraphrase):
- TIER 1 shapes, refused everywhere: `/\b\d{3,4}\s+tests?\s*\/\s*\d+\s+suites?\b/`, `/\(\d{3,4}\s+pass\s*\+\s*\d+\s+env skip/`, `/\(\d+\+\s+tests\)/`, `/\.test\.ts`?[ \t]*(?!:)\(?\d+\/\d+\)?/`
- TIER 2 line-level, only on lines matching MEASUREMENT_CTX = `/\b(tests|suite|suites|passed|failed|green|assertions)\b|\b(pass|fail)\b|files\s*:|measured|re-?run|fold|records?|counts?/i`:
  - suite-ratio: `/\b\d{3,4}\/\d{3,4}\b/`  (THREE or FOUR digits each side — so `63/63` is NOT matched, `105/105` IS)
  - per-file-count: a token whose stem (minus a trailing `.test.ts`) is a real basename in `test/*.test.ts` on disk, immediately followed by `:`/`=`/whitespace then a number, e.g. `skills-truth 18`, `gate-wiring 52`, `error-redaction 96`. Guard: `.test.ts` immediately followed by `:` is a citation, not a count.

DELIVER, as exact counts AND line numbers (file:line) for every distinct occurrence:

(A) CENSUS OF docs/agent-registry.md — every line that asserts a test/suite measurement count in ANY of these forms, grouped:
   A1. TIER-1 shapes (the four above).
   A2. TIER-2 suite-ratio with 3-4 digits (e.g. `105/105`, `103/103`).
   A3. TWO-DIGIT ratios the gate's `\d{3,4}` deliberately does NOT match (e.g. `63/63`, `42/42`, `15/15`, `8/8`, `50/50`, `37/35`, `13/13`, `91/91`, `26/26`, `40/40`, `9/9`, `16/16`, `7/7`, `10/9`, `6/6`, `3/3`, `2/2`, `5/5`). Give the total and list each distinct ratio string with its line numbers.
   A4. Bare "N tests" / "N pass" / "N fail" / "N suites" word forms with NO ratio (e.g. `33 tests, 32 pass 0 fail`, `18 tests / 17 pass / 1 fail`, `31 tests were green`, `5/5 green`). Give the total and list them with line numbers.
   A5. per-file-count shapes (`<test-basename> N`) the gate DOES match, and any the gate does NOT match (e.g. a count attached to a file path that is not a `test/*.test.ts` basename, or a count written far from the basename).

(B) THE SAME CENSUS for .brain/agent-registry.md, in the same A1..A5 groups, totals only where the file is huge — but give the total per group plus the line numbers of every TIER-1 shape and every 3-4 digit suite-ratio (those are the ones that would be caught if `.brain` were ever a doc surface).

(C) DERIVE the basenames yourself: list `test/*.test.ts` basenames on disk (`ls test/*.test.ts`). Then, for both registry files, state how many per-file-count candidates match a real basename vs how many are near-misses (e.g. `capability-dispatch` IS a basename; `skill-truth` is not).

(D) A VERDICT LINE per file: is docs/agent-registry.md a `RECORD_PATH` under the gate (the gate's `RECORD_PATH = /(^|\/)(CHANGELOG\.md)$|(\/handoffs\/)|(\/superpowers\/specs\/)/`) and does its current text contain any match for the gate's `LIVE_NUMBER_POINTER = /not a current total|not current totals?|never prose|never (to be |ever )?read as today|(get|read) (it|the truth) from (a|the) run/i`? Answer both yes/no with the matched string or "no match".

METHOD: use `grep -nE` / `rg -n` with the exact regexes above (quote them properly), and read the two files to confirm. Prefer a small throwaway script ONLY under /home/me/.cache/orch/tmp if a regex pass is awkward — NEVER write into the repo. Do not use python/node one-liners that could ENOSPC; rg/grep is enough.

RETURN: the grouped census above as compact plain text with exact integers and `file:line` refs. No prose essay, no recommendations, no edits. If you edit any file, say so loudly as a failure.
