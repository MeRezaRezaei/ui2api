You are an L2 search lane in /home/me/Documents/projects/ui2api. Your job is ONE narrow SEARCH, then a report. Do NOT fix anything. Do NOT edit any file.

## CONTEXT

This repo has a defect class where a single FACT is asserted in more than one place and the copies drift. Two already found: a COUNT restated in prose that code could compute; a documented FORMAT/orientation stated wrongly in two files.

## YOUR NARROW SLICE (yours alone)

**NUMBERS / COUNTS / FORMATS restated in prose across the documentation set, that the code could compute.**

Doc files in scope (do NOT read or touch `.brain/**`, and do NOT propose edits to `README.md` — but DO include README.md in the SEARCH, it is a doc owner):
`AGENTS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, `VERBATIM.md`, `docs/*.md`, `.agents/skills/ui2api/**`, `.gitlab-ci.yml` (READ ONLY, never edit), `.github/workflows/*.yml` (READ ONLY).

## METHOD

1. Find every COUNT claim in the docs. Grep for the patterns that introduce numbers: `\b\d+ (capabilit|package|site|sites|chat|builtin|built-in|runner|column|row|knob|env|word|class|test|suite|verb|goal|account|file|path|line|command|flag|endpoint|route)\b`. Also read the sections of `AGENTS.md` that state counts explicitly — I know it claims things like a chat-set size, a builtin-vs-packaged split, a capabilities-package directory count, and a knob-table row count.
2. For each count claim, DERIVE the truth from the code and compare:
   - chat-set size / builtin-vs-packaged split: there is an existing derivation recipe already written in `AGENTS.md` itself (a `npx tsx -e '...'` one-liner using `defaultChatProfiles` from `src/prompt/registry.ts` and `BUILTIN_PROFILES` from `src/profile/profile.ts`). RUN IT (bounded with `timeout -k 5 120`) and report the real numbers.
   - capabilities package dirs on disk vs the number the doc claims vs how many have a manifest.json.
   - knob-table row count in `AGENTS.md` vs the number of `UI2API_*` rows actually present in that table vs knobs actually read in src/+scripts/.
   - runner count in `test/capability-dispatch.test.ts` vs the real runner set.
3. Find every documented FORMAT / column order / layout stated in 2+ files. Candidates: the knob TABLE's column order; the registry JSON shape (`GET /registry` packages/tools/accounts); the `capabilities/<id>/` package directory layout; the commit-map format (`docs/RECONSTRUCTION-RUNBOOK.md` — orientation `old -> new`); the index/verbatim row format; any "id,name,url,status,tools[]" style field-order statement. For each, name both files and say how they'd disagree.
4. Report any place a doc states a count/format that is ALREADY machine-pinned by an existing test. Those are NOT candidates (already owned). Name the pinning test so the next lane does not re-do them. Specifically check whether these exist and what they cover: `test/doc-numbers-truth.test.ts`, `test/doc-unverifiable-counts.test.ts`, `test/env-knob-truth.test.ts`, `test/ci-contract-knob-cites.test.ts`, `test/generated-doc-truth.test.ts`, `test/function-doc-truth.test.ts`, `test/codefor-prose-table.test.ts`.

## DELIVERABLE — final message, plain text:

Two parts.
PART A — ranked list of REAL duplicated count/format facts. For each:
- FACT: the claim, quoted, with the doc file:line
- OWNERS: every file:line asserting it (2+ required; say "single owner" and drop it otherwise)
- MEASURED TRUTH: the real value you derived, and the command you ran to derive it
- DRIFT: one CONCRETE edit to code that silently falsifies the doc, named
- RANK 1..N, VERDICT REAL or WEAK + why

PART B — a coverage map: which counts/formats in the docs are ALREADY machine-pinned, naming the pinning test file and roughly what it asserts. This tells the next lane what NOT to redo.

Negative results are valuable. Do not manufacture candidates. Every command `timeout -k 5 <secs> <cmd>`. Do not edit anything. Do not run the test suite.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
