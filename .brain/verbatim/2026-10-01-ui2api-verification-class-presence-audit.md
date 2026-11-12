READ-ONLY MEASUREMENT TASK in /home/me/Documents/projects/ui2api. You are L3. You owe ONE narrow answer and must NOT edit, create, or delete any file; must NOT run git add/commit/checkout/stash. Every command must be bounded `timeout -k 5 <secs> <cmd>`; exit 124 is a named failure to report, not a retry. Never print secret material (no tokens/cookies/session JSON values) — field names, class names and counts only. NEVER write to test/model-verification-consistent.test.ts; you may READ it.

GOAL: Enumerate exactly which verification-class names each PROSE/GATE construct names, by reading the text with a script — no typing from memory.

The constructs to measure, all inside capabilities/model-verification.json unless stated:
1. `honestyRule` (top-level string)
2. `classVocabularyGap` (object — measure it whole, and its nested keys: theProblem, whatWasRefused, whatWasDoneInsteadOn2026-09-30, howItWasClosedOn2026-09-30ByGOAL158, theRowsThatMoved[], noAnswerersPromoted)
3. `goal163VocabularyGap` (object — theProblem, whatWasDoneInstead, theAsk, priorGapStillOpen, goal164Resolution.whatWasDone)
4. `classificationRule` (object — where, whyItIsCode, howTheRecordIsHeldToIt, pinnedBy, refusal)
5. `classes` (object — its KEY LIST is the enumeration)
6. The `falsifiedByThisSweep` array and `goal165ReMeasurement` object.

For EACH of the nine class names below, report a boolean: is the literal string present in that construct's text?
ANSWERS, SIGN-OUT, WALL-CHALLENGE, COMPOSER-DRIFT, CONTENDED-TIMEOUT, NON-ANSWER-READ, ANSWER-UNREADABLE, UNATTRIBUTED-NO-ANSWER, UNMEASURED.

Use a node script that walks the object and stringifies each construct, then does an exact substring test per class name. Print a matrix: one row per construct, one column per class name, PRESENT/absent. Report the exact key list of `classes` in its declared order.

ALSO: in test/model-verification-consistent.test.ts (READ ONLY — never write), report which of the nine class-name literals appear, with line numbers, and which RULE numbers exist in that file (grep for `RULE ` and the rule constants/names). Name the rules by their declared identifier and line.

DELIVER (an answer, not a patch):
- The presence matrix.
- The `classes` key list in declared order.
- The test-file rule inventory with class literals and line numbers.
- The exact commands you ran with their real output.
- What you could NOT determine, named plainly.
