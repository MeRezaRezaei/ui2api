You are an L2 search lane in /home/me/Documents/projects/ui2api. Your job is ONE narrow SEARCH, then a report. Do NOT fix anything. Do NOT edit any file.

## CONTEXT — why this search exists

This repo has a defect class where a single FACT is asserted in more than one place and the copies drift. Already found: a concept-word vocabulary typed three times; MODEL_ANSWER_CLASSES hand-typed instead of imported; a "closed list" of words hard-coded as regexes while the code claimed to execute named things.

## YOUR NARROW SLICE (yours alone, do not search other slices)

**LIST / VOCABULARY re-typed instead of derived or imported — especially where the list GATES a safety property.**

Anchor files to read FIRST (they are the known vocabulary owners):
- `src/prompt/consumer-surface.ts` — exports `CONCEPT_TERMS` (search for it)
- `src/prompt/error-redaction.ts` — imports CONCEPT_TERMS; also historically had a hand-written 15-word delete rule and an 8-word re-check
- `src/prompt/verification-class.ts` — exports `VERIFICATION_CLASSES`, `SIGN_IN_MESSAGE_PATTERN`, and other class lists
- `src/prompt/registry.ts:619` — `MODEL_ANSWER_CLASSES = VERIFICATION_CLASSES` (this one is CORRECT: it derives. It is your model of what right looks like.)
- `src/runtime/capability-probe.ts` — consumes restriction markers

## METHOD

1. Read `consumer-surface.ts` and `error-redaction.ts` and `verification-class.ts` closely. Enumerate EVERY word-list / class-list / regex-set they own. For each, note the exact list contents and its owner line.
2. `grep -rn` the individual list MEMBER WORDS (not the whole list) across `src/` and `scripts/` and `test/`. A member word appearing in a second module's own literal list is the signal. Use short distinctive words to avoid noise.
3. Hunt for these specific proven-real patterns:
   a. A word list expressed as an ARRAY in one module and as `new RegExp("a|b|c")` or `/a|b|c/` in another, where the two are supposed to be the same set. Report the exact diff of members.
   b. A class/verdict enumeration (`ANSWERS`, `SIGN-OUT`, `WALL-CHALLENGE`, ...) typed as a literal `["A","B","C"]` anywhere it could be imported from `VERIFICATION_CLASSES` instead. This exact defect was found before under a false comment claiming it was "the closed class vocabulary".
   c. A site-id list, capability-id list, or forbidden-path list re-typed. Check `capabilities/*/manifest.json` capability ids against any hard-coded capability list in `src/` (e.g. in http.ts routing, capability-dispatch.ts, or a gate test). Note: `test/capability-dispatch.test.ts` may already pin this — if a pin exists and IMPORTS/derives, that class is already owned; if the pin HARD-CODES the list, that is a real candidate.
   d. Env-knob NAMES re-typed: any `UI2API_*` string literal written in a module other than the one that reads it (e.g. in a doc-like comment, a test, or a second module) that could drift from the reader.
4. For each candidate, state whether a pin/test already DERIVES it (fine) or HARD-CODES it (candidate).

## DELIVERABLE — final message, plain text:

Ranked list. For EACH candidate exactly:
- FACT: the list, quoted with its members
- OWNERS: every `file:line` (2+ required; single-owner facts: state "single owner" and do not pad)
- DRIFT: one CONCRETE edit to one owner that leaves the other wrong. Name the edit and the wrong resulting behaviour. "Could differ" is not acceptable.
- RANK 1..N by blast radius (does this list GATE a safety property — e.g. redaction of internal error text, refusal classification, account privacy, secret leakage? those rank highest) × likelihood of drift.
- VERDICT: REAL or WEAK + why. Coupled sites (one imports the other, or a test imports the owner) are NOT duplicates — call them WEAK and say "coupled".

Negative results are valuable — if a class is clean, say so plainly. Do not manufacture candidates. Do not read .brain/**. Do not run the test suite. Every command `timeout -k 5 <secs> <cmd>`.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
